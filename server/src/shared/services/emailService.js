const https = require('https');
const path = require('path');
const fs = require('fs');
const getTransporter = require('../config/email');
const { escapeHtml } = require('../utils/passwordGenerator');

const BASE_URL = process.env.CLIENT_URL || 'http://localhost:5173';
const EMAIL_FROM = process.env.EMAIL_FROM || 'BinariKode <binarikode@gmail.com>';
const SKIP_EMAIL = process.env.DEV_SKIP_EMAIL_VERIFY === 'true';

// Logo PNG path for inline email attachment
const LOGO_PATH = path.join(__dirname, '../assets/logo.png');

function getLogoBase64() {
  try {
    if (fs.existsSync(LOGO_PATH)) {
      return fs.readFileSync(LOGO_PATH).toString('base64');
    }
  } catch (err) {
    console.warn('Could not read logo.png for email embedding:', err.message);
  }
  return '';
}

/**
 * Helper to parse sender name and email from EMAIL_FROM string
 */
function parseSender() {
  let senderEmail = 'binarikode@gmail.com';
  let senderName = 'BinariKode Platform';
  const fromMatch = (process.env.EMAIL_FROM || '').match(/^(?:(.*)<)?([^<>]+)>?$/);
  if (fromMatch) {
    if (fromMatch[1]) senderName = fromMatch[1].trim().replace(/['"]/g, '');
    if (fromMatch[2]) senderEmail = fromMatch[2].trim();
  }
  return { name: senderName, email: senderEmail };
}

/**
 * Send an email directly via the Brevo REST API (HTTPS Port 443, forced IPv4)
 */
function sendViaBrevoApi({ toEmail, toName, subject, htmlContent }) {
  if (!process.env.BREVO_API_KEY) return Promise.resolve(null);

  const sender = parseSender();
  const payloadObj = {
    sender,
    to: [{ email: toEmail, name: toName || toEmail }],
    subject,
    htmlContent,
  };

  const logoBase64 = getLogoBase64();
  if (logoBase64) {
    payloadObj.attachment = [
      {
        content: logoBase64,
        name: 'logo.png',
      },
    ];
  }

  const payload = JSON.stringify(payloadObj);

  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'api.brevo.com',
      port: 443,
      path: '/v3/smtp/email',
      method: 'POST',
      family: 4, // Enforce IPv4
      headers: {
        'api-key': process.env.BREVO_API_KEY,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Content-Length': Buffer.byteLength(payload),
      },
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data || '{}');
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(parsed);
          } else {
            reject(new Error(parsed.message || `Brevo API HTTP ${res.statusCode}`));
          }
        } catch (err) {
          reject(new Error(`Failed to parse Brevo response: ${err.message}`));
        }
      });
    });

    req.on('error', (err) => reject(err));
    req.write(payload);
    req.end();
  });
}

/**
 * Standard email header with inline CID logo image
 */
function getEmailHeaderHtml(subtitle = 'Campus Coding &amp; Assessment Engine') {
  return `
    <table cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 24px;">
      <tr>
        <td style="vertical-align: middle; padding-right: 14px;">
          <img src="cid:logo.png" width="44" height="44" alt="BinariKode Logo" style="display: block; width: 44px; height: 44px; border-radius: 10px; border: 0;" />
        </td>
        <td style="vertical-align: middle;">
          <h2 style="color: #f59e0b; margin: 0; font-size: 20px; font-weight: bold; line-height: 1.2;">BinariKode Platform</h2>
          <p style="color: #a8a29e; font-size: 13px; margin: 2px 0 0 0;">${subtitle}</p>
        </td>
      </tr>
    </table>
  `;
}

/**
 * Send email verification link.
 */
const sendVerificationEmail = async (user, rawToken) => {
  if (SKIP_EMAIL) {
    console.log(`[DEV] Skipping verification email for ${user.email}`);
    return;
  }

  const verifyUrl = `${BASE_URL}/verify-email?token=${rawToken}`;
  const subject = 'Verify your BinariKode account';
  const htmlContent = `
    <div style="font-family: Inter, sans-serif; max-width: 560px; margin: auto; background: #141210; color: #fafafa; border-radius: 12px; padding: 40px; border: 1px solid #292524;">
      ${getEmailHeaderHtml('Identity &amp; Account Verification')}
      <h3 style="color: #ffffff; margin-bottom: 12px;">Verify your email</h3>
      <p style="color: #d6d3d1; font-size: 14px; line-height: 1.6; margin-bottom: 24px;">Hi ${escapeHtml(user.fullName)}, click the button below to verify your account.</p>
      <a href="${verifyUrl}" style="display: inline-block; background: #d97706; color: #ffffff; padding: 12px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 14px;">Verify Email</a>
      <p style="color: #71717a; font-size: 12px; margin-top: 24px;">This link expires in 24 hours. If you did not register, please ignore this email.</p>
    </div>
  `;

  if (process.env.BREVO_API_KEY) {
    try {
      await sendViaBrevoApi({ toEmail: user.email, toName: user.fullName, subject, htmlContent });
      return;
    } catch (err) {
      console.warn('Brevo API delivery failed, falling back to SMTP:', err.message);
    }
  }

  const transporter = getTransporter();
  await transporter.sendMail({
    from: EMAIL_FROM,
    to: user.email,
    subject,
    html: htmlContent,
    attachments: fs.existsSync(LOGO_PATH)
      ? [{ filename: 'logo.png', path: LOGO_PATH, cid: 'logo.png' }]
      : [],
  });
};

/**
 * Send password reset email.
 */
const sendPasswordResetEmail = async (user, rawToken) => {
  if (SKIP_EMAIL) return;

  const resetUrl = `${BASE_URL}/reset-password?token=${rawToken}`;
  const subject = 'Reset your BinariKode password';
  const htmlContent = `
    <div style="font-family: Inter, sans-serif; max-width: 560px; margin: auto; background: #141210; color: #fafafa; border-radius: 12px; padding: 40px; border: 1px solid #292524;">
      ${getEmailHeaderHtml('Security &amp; Password Recovery')}
      <h3 style="color: #f59e0b; margin-bottom: 8px;">Reset your password</h3>
      <p style="color: #a8a29e; margin-bottom: 24px;">Hi ${escapeHtml(user.fullName)}, click below to reset your password.</p>
      <a href="${resetUrl}" style="display: inline-block; background: #d97706; color: #ffffff; padding: 12px 28px; border-radius: 8px; text-decoration: none; font-weight: 600;">Reset Password</a>
      <p style="color: #71717a; font-size: 12px; margin-top: 24px;">This link expires in 1 hour.</p>
    </div>
  `;

  if (process.env.BREVO_API_KEY) {
    try {
      await sendViaBrevoApi({ toEmail: user.email, toName: user.fullName, subject, htmlContent });
      return;
    } catch (err) {
      console.warn('Brevo API reset delivery failed, falling back to SMTP:', err.message);
    }
  }

  const transporter = getTransporter();
  await transporter.sendMail({
    from: EMAIL_FROM,
    to: user.email,
    subject,
    html: htmlContent,
    attachments: fs.existsSync(LOGO_PATH)
      ? [{ filename: 'logo.png', path: LOGO_PATH, cid: 'logo.png' }]
      : [],
  });
};

/**
 * Send organization welcome email with initial password to the org admin.
 */
const sendOrganizationWelcomeEmail = async ({
  adminEmail,
  adminName,
  collegeName,
  collegeCode,
  password,
  loginUrl = `${BASE_URL}/login?college=${collegeCode}`,
}) => {
  const isBrevoConfigured = Boolean(
    process.env.BREVO_API_KEY ||
      (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS)
  );

  const emailSubject = `Welcome to BinariKode - Access Credentials for ${collegeName}`;
  const htmlContent = `
    <div style="font-family: Inter, sans-serif; max-width: 580px; margin: auto; background: #141210; color: #fafafa; border-radius: 12px; padding: 40px; border: 1px solid #292524;">
      ${getEmailHeaderHtml('Campus Coding &amp; Evaluation System')}
      <h3 style="color: #ffffff; margin-bottom: 12px;">Welcome to BinariKode, ${escapeHtml(adminName)}!</h3>
      <p style="color: #d6d3d1; font-size: 14px; line-height: 1.6;">
        An institutional organization tenant has been provisioned for <strong>${escapeHtml(collegeName)}</strong>. You have been designated as the primary Organization Administrator.
      </p>
      <div style="background: #1c1917; border: 1px solid #44403c; border-radius: 8px; padding: 18px; margin: 24px 0;">
        <p style="margin: 0 0 8px 0; font-size: 12px; color: #a8a29e; text-transform: uppercase; letter-spacing: 0.05em; font-weight: 600;">Your Access Credentials</p>
        <p style="margin: 4px 0; font-size: 14px; color: #fafafa;"><strong>Organization Code:</strong> <code style="background: #292524; padding: 2px 6px; border-radius: 4px; color: #fbbf24;">${escapeHtml(collegeCode)}</code></p>
        <p style="margin: 4px 0; font-size: 14px; color: #fafafa;"><strong>Admin Login Email:</strong> ${escapeHtml(adminEmail)}</p>
        <p style="margin: 4px 0; font-size: 14px; color: #fafafa;"><strong>Initial Password:</strong> <code style="background: #292524; padding: 2px 6px; border-radius: 4px; color: #fbbf24;">${escapeHtml(password)}</code></p>
      </div>
      <div style="margin-top: 24px;">
        <a href="${loginUrl}" style="display: inline-block; background: #d97706; color: #ffffff; padding: 12px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 14px;">Log In to Admin Portal</a>
      </div>
      <p style="color: #78716c; font-size: 12px; margin-top: 28px; border-top: 1px solid #292524; padding-top: 16px;">
        For institutional security, please log in and change your temporary password immediately.
      </p>
    </div>
  `;

  if (!isBrevoConfigured || SKIP_EMAIL) {
    console.log('\n======================================================');
    console.log('✉️  [BREVO MODE: SIMULATED EMAIL TRANSMISSION]');
    console.log(`   To:           ${adminEmail}`);
    console.log(`   Admin Name:   ${adminName}`);
    console.log(`   Organization: ${collegeName} (${collegeCode})`);
    console.log(`   Initial Pass: ${password}`);
    console.log(`   Login URL:    ${loginUrl}`);
    console.log('======================================================\n');

    return {
      sent: true,
      mode: 'brevo_simulated',
      message: `Credentials generated and simulated for ${adminEmail} (Brevo Dev Mode).`,
      adminEmail,
    };
  }

  // 1. Attempt Brevo REST API
  if (process.env.BREVO_API_KEY) {
    try {
      const apiResult = await sendViaBrevoApi({
        toEmail: adminEmail,
        toName: adminName,
        subject: emailSubject,
        htmlContent,
      });

      console.log(`✓ Brevo REST API email dispatched to ${adminEmail} (MessageId: ${apiResult.messageId})`);
      return {
        sent: true,
        mode: 'brevo_live',
        message: `Credentials successfully dispatched to ${adminEmail} via Brevo API.`,
        adminEmail,
        messageId: apiResult.messageId,
      };
    } catch (apiErr) {
      console.warn('Brevo API dispatch failed, falling back to SMTP relay:', apiErr.message);
    }
  }

  // 2. Fallback to Brevo SMTP
  try {
    const transporter = getTransporter();
    await transporter.sendMail({
      from: EMAIL_FROM,
      to: adminEmail,
      subject: emailSubject,
      html: htmlContent,
      attachments: fs.existsSync(LOGO_PATH)
        ? [{ filename: 'logo.png', path: LOGO_PATH, cid: 'logo.png' }]
        : [],
    });

    console.log(`✓ Brevo SMTP email dispatched to ${adminEmail}`);
    return {
      sent: true,
      mode: 'brevo_live',
      message: `Credentials successfully dispatched to ${adminEmail} via Brevo SMTP.`,
      adminEmail,
    };
  } catch (err) {
    console.error('Failed to send Brevo welcome email:', err);
    return {
      sent: false,
      mode: 'brevo_failed',
      message: `Failed to deliver email: ${err.message}`,
      adminEmail,
    };
  }
};

/**
 * Send HOD provisioning email with initial temporary credentials.
 * Throws on failure to support multi-document database rollback.
 */
const sendHodCredentialsEmail = async ({
  hodEmail,
  hodName,
  departmentName,
  collegeName,
  collegeCode,
  password,
  tempPasswordExpiresAt,
  loginUrl = `${BASE_URL}/login?college=${collegeCode}`,
}) => {
  const isBrevoConfigured = Boolean(
    process.env.BREVO_API_KEY ||
      (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS)
  );

  const safeHodName = escapeHtml(hodName || 'Department HOD');
  const safeDeptName = escapeHtml(departmentName || 'Academic Department');
  const safeCollegeName = escapeHtml(collegeName || 'Campus Platform');
  const safeCollegeCode = escapeHtml(collegeCode || 'default');
  const safePassword = escapeHtml(password);

  const emailSubject = `Welcome to BinariKode - HOD Access Credentials for ${safeDeptName}`;
  const expiryFormatted = tempPasswordExpiresAt
    ? new Date(tempPasswordExpiresAt).toLocaleString('en-US', {
        timeZone: 'Asia/Kolkata',
        dateStyle: 'medium',
        timeStyle: 'short',
      }) + ' IST'
    : '72 hours';

  const htmlContent = `
    <div style="font-family: Inter, sans-serif; max-width: 580px; margin: auto; background: #141210; color: #fafafa; border-radius: 12px; padding: 40px; border: 1px solid #292524;">
      ${getEmailHeaderHtml('Campus Coding &amp; Assessment Engine')}
      <h3 style="color: #ffffff; margin-bottom: 12px;">Welcome, ${safeHodName}!</h3>
      <p style="color: #d6d3d1; font-size: 14px; line-height: 1.6;">
        You have been appointed as the <strong>Head of Department (HOD)</strong> for <strong>${safeDeptName}</strong> at <strong>${safeCollegeName}</strong>.
      </p>
      <div style="background: #1c1917; border: 1px solid #44403c; border-radius: 8px; padding: 18px; margin: 24px 0;">
        <p style="margin: 0 0 8px 0; font-size: 12px; color: #a8a29e; text-transform: uppercase; letter-spacing: 0.05em; font-weight: 600;">Your Access Credentials</p>
        <p style="margin: 4px 0; font-size: 14px; color: #fafafa;"><strong>College Code:</strong> <code style="background: #292524; padding: 2px 6px; border-radius: 4px; color: #fbbf24;">${safeCollegeCode}</code></p>
        <p style="margin: 4px 0; font-size: 14px; color: #fafafa;"><strong>Department:</strong> ${safeDeptName}</p>
        <p style="margin: 4px 0; font-size: 14px; color: #fafafa;"><strong>Login Email:</strong> ${escapeHtml(hodEmail)}</p>
        <p style="margin: 4px 0; font-size: 14px; color: #fafafa;"><strong>Temporary Password:</strong> <code style="background: #292524; padding: 2px 6px; border-radius: 4px; color: #fbbf24; font-weight: bold; letter-spacing: 1px;">${safePassword}</code></p>
        <p style="margin: 8px 0 0; font-size: 12px; color: #ef4444;"><strong>Expires:</strong> Within 72 hours (${expiryFormatted})</p>
      </div>
      <div style="margin-top: 24px;">
        <a href="${loginUrl}" style="display: inline-block; background: #d97706; color: #ffffff; padding: 12px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 14px;">Log In to HOD Portal</a>
      </div>
      <p style="color: #78716c; font-size: 12px; margin-top: 28px; border-top: 1px solid #292524; padding-top: 16px;">
        For institutional security, this temporary password must be changed immediately upon first login. Do not share these credentials with anyone.
      </p>
    </div>
  `;

  if (!isBrevoConfigured || SKIP_EMAIL) {
    console.log('\n======================================================');
    console.log('✉️  [BREVO MODE: SIMULATED HOD CREDENTIALS EMAIL]');
    console.log(`   To:           ${hodEmail}`);
    console.log(`   HOD Name:     ${hodName}`);
    console.log(`   Department:   ${departmentName}`);
    console.log(`   College:      ${collegeName} (${collegeCode})`);
    console.log(`   Temp Pass:    ${password}`);
    console.log(`   Expires:      ${expiryFormatted}`);
    console.log('======================================================\n');
    return {
      sent: true,
      mode: 'brevo_simulated',
      message: `HOD credentials simulated for ${hodEmail}.`,
    };
  }

  // 1. Primary: Brevo HTTPS REST API (Port 443, forced IPv4)
  if (process.env.BREVO_API_KEY) {
    try {
      const res = await sendViaBrevoApi({
        toEmail: hodEmail,
        toName: hodName,
        subject: emailSubject,
        htmlContent,
      });
      console.log(`✓ Brevo API email dispatched to HOD ${hodEmail} (${res?.messageId || 'OK'})`);
      return {
        sent: true,
        mode: 'brevo_live',
        message: 'Credentials successfully dispatched to HOD via Brevo API.',
        messageId: res?.messageId,
      };
    } catch (apiErr) {
      console.warn('Brevo REST API delivery failed for HOD, attempting SMTP fallback:', apiErr.message);
    }
  }

  // 2. Secondary: Brevo SMTP Relay (Port 587, forced IPv4)
  try {
    const transporter = getTransporter();
    const info = await transporter.sendMail({
      from: EMAIL_FROM,
      to: hodEmail,
      subject: emailSubject,
      html: htmlContent,
      attachments: fs.existsSync(LOGO_PATH)
        ? [{ filename: 'logo.png', path: LOGO_PATH, cid: 'logo.png' }]
        : [],
    });
    console.log(`✓ Brevo SMTP email dispatched to HOD ${hodEmail} (${info?.messageId || 'OK'})`);
    return {
      sent: true,
      mode: 'brevo_live',
      message: 'Credentials successfully dispatched to HOD via Brevo SMTP.',
      messageId: info?.messageId,
    };
  } catch (smtpErr) {
    console.error('All Brevo transmission channels failed for HOD:', smtpErr);
    throw new Error(`Failed to deliver credentials email to ${hodEmail}: ${smtpErr.message}`);
  }
};

/**
 * Send Teacher Invitation Email dispatched by HOD.
 */
const sendTeacherInvitationEmail = async ({
  teacherEmail,
  hodName,
  departmentName,
  collegeName,
  collegeCode,
  registerUrl,
}) => {
  const isBrevoConfigured = Boolean(
    process.env.BREVO_API_KEY ||
      (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS)
  );

  const safeTeacherEmail = escapeHtml(teacherEmail);
  const safeHodName = escapeHtml(hodName || 'Head of Department');
  const safeDeptName = escapeHtml(departmentName || 'Academic Department');
  const safeCollegeName = escapeHtml(collegeName || 'Campus Platform');
  const safeCollegeCode = escapeHtml(collegeCode || 'default');
  const safeRegisterUrl = registerUrl || `${BASE_URL}/register?email=${encodeURIComponent(teacherEmail)}`;

  const emailSubject = `Faculty Invitation - Join ${safeDeptName} on BinariKode`;
  const htmlContent = `
    <div style="font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 580px; margin: auto; background: #141210; color: #fafafa; border-radius: 12px; padding: 40px; border: 1px solid #292524;">
      ${getEmailHeaderHtml('Faculty &amp; Academic Onboarding')}
      <h3 style="color: #ffffff; margin-bottom: 12px;">You're Invited to Join as Faculty</h3>
      <p style="color: #d6d3d1; font-size: 14px; line-height: 1.6;">
        <strong>${safeHodName}</strong> has invited you to join the faculty roster for the <strong>${safeDeptName}</strong> department at <strong>${safeCollegeName}</strong>.
      </p>
      <div style="background: #1c1917; border: 1px solid #44403c; border-radius: 8px; padding: 18px; margin: 24px 0;">
        <p style="margin: 0 0 8px 0; font-size: 12px; color: #a8a29e; text-transform: uppercase; letter-spacing: 0.05em; font-weight: 600;">Invitation Details</p>
        <p style="margin: 4px 0; font-size: 14px; color: #fafafa;"><strong>Institution:</strong> ${safeCollegeName} (<code style="background: #292524; padding: 2px 6px; border-radius: 4px; color: #fbbf24;">${safeCollegeCode}</code>)</p>
        <p style="margin: 4px 0; font-size: 14px; color: #fafafa;"><strong>Department:</strong> ${safeDeptName}</p>
        <p style="margin: 4px 0; font-size: 14px; color: #fafafa;"><strong>Eligible Email:</strong> <code style="background: #292524; padding: 2px 6px; border-radius: 4px; color: #fbbf24;">${safeTeacherEmail}</code></p>
      </div>
      <p style="color: #d6d3d1; font-size: 14px; line-height: 1.6; margin-bottom: 24px;">
        To activate your faculty account, complete your registration by setting your password and verifying your email.
      </p>
      <div style="margin-top: 24px;">
        <a href="${safeRegisterUrl}" style="display: inline-block; background: #d97706; color: #ffffff; padding: 12px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 14px;">Complete Teacher Registration</a>
      </div>
      <p style="color: #78716c; font-size: 12px; margin-top: 28px; border-top: 1px solid #292524; padding-top: 16px;">
        This invitation link is valid for 7 days. If you did not anticipate this invite, please disregard this email.
      </p>
    </div>
  `;

  if (!isBrevoConfigured || SKIP_EMAIL) {
    console.log('\n======================================================');
    console.log('✉️  [BREVO MODE: SIMULATED TEACHER INVITATION EMAIL]');
    console.log(`   To:           ${teacherEmail}`);
    console.log(`   Invited By:   ${hodName}`);
    console.log(`   Department:   ${departmentName}`);
    console.log(`   College:      ${collegeName}`);
    console.log(`   Register URL: ${safeRegisterUrl}`);
    console.log('======================================================\n');
    return {
      sent: true,
      mode: 'brevo_simulated',
      message: `Teacher invitation simulated for ${teacherEmail}.`,
    };
  }

  // 1. Primary: Brevo REST API
  if (process.env.BREVO_API_KEY) {
    try {
      const res = await sendViaBrevoApi({
        toEmail: teacherEmail,
        toName: teacherEmail,
        subject: emailSubject,
        htmlContent,
      });
      console.log(`✓ Brevo API invitation dispatched to teacher ${teacherEmail} (${res?.messageId || 'OK'})`);
      return {
        sent: true,
        mode: 'brevo_live',
        message: 'Invitation successfully dispatched via Brevo API.',
        messageId: res?.messageId,
      };
    } catch (apiErr) {
      console.warn('Brevo REST API invite failed, attempting SMTP fallback:', apiErr.message);
    }
  }

  // 2. Secondary: Brevo SMTP
  try {
    const transporter = getTransporter();
    const info = await transporter.sendMail({
      from: EMAIL_FROM,
      to: teacherEmail,
      subject: emailSubject,
      html: htmlContent,
      attachments: fs.existsSync(LOGO_PATH)
        ? [{ filename: 'logo.png', path: LOGO_PATH, cid: 'logo.png' }]
        : [],
    });
    console.log(`✓ Brevo SMTP invitation dispatched to teacher ${teacherEmail} (${info?.messageId || 'OK'})`);
    return {
      sent: true,
      mode: 'brevo_live',
      message: 'Invitation successfully dispatched via Brevo SMTP.',
      messageId: info?.messageId,
    };
  } catch (smtpErr) {
    console.error('All transmission channels failed for teacher invite:', smtpErr);
    throw new Error(`Failed to deliver invitation email to ${teacherEmail}: ${smtpErr.message}`);
  }
};

/**
 * Send Student Invitation Email dispatched by HOD.
 */
const sendStudentInvitationEmail = async ({
  studentEmail,
  hodName,
  departmentName,
  collegeName,
  collegeCode,
  registerUrl,
}) => {
  // Paused to conserve Brevo free-tier quota (300 emails/day limit)
  console.log(`[Email Paused] Student invitation email to ${studentEmail} bypassed (Brevo free-tier quota conservation).`);
  return {
    sent: false,
    skipped: true,
    mode: 'quota_conserved',
    message: 'Student invitation email bypassed to conserve Brevo quota.',
  };

  const isBrevoConfigured = Boolean(
    process.env.BREVO_API_KEY ||
      (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS)
  );

  const safeStudentEmail = escapeHtml(studentEmail);
  const safeHodName = escapeHtml(hodName || 'Head of Department');
  const safeDeptName = escapeHtml(departmentName || 'Academic Department');
  const safeCollegeName = escapeHtml(collegeName || 'Campus Platform');
  const safeCollegeCode = escapeHtml(collegeCode || 'default');
  const safeRegisterUrl = registerUrl || `${BASE_URL}/register?email=${encodeURIComponent(studentEmail)}`;

  const emailSubject = `Student Invitation - Join ${safeDeptName} on BinariKode`;
  const htmlContent = `
    <div style="font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 580px; margin: auto; background: #141210; color: #fafafa; border-radius: 12px; padding: 40px; border: 1px solid #292524;">
      ${getEmailHeaderHtml('Student &amp; Academic Onboarding')}
      <h3 style="color: #ffffff; margin-bottom: 12px;">You're Invited to Join as a Student</h3>
      <p style="color: #d6d3d1; font-size: 14px; line-height: 1.6;">
        <strong>${safeHodName}</strong> has authorized your student account for the <strong>${safeDeptName}</strong> cohort at <strong>${safeCollegeName}</strong>.
      </p>
      <div style="background: #1c1917; border: 1px solid #44403c; border-radius: 8px; padding: 18px; margin: 24px 0;">
        <p style="margin: 0 0 8px 0; font-size: 12px; color: #a8a29e; text-transform: uppercase; letter-spacing: 0.05em; font-weight: 600;">Invitation Details</p>
        <p style="margin: 4px 0; font-size: 14px; color: #fafafa;"><strong>Institution:</strong> ${safeCollegeName} (<code style="background: #292524; padding: 2px 6px; border-radius: 4px; color: #fbbf24;">${safeCollegeCode}</code>)</p>
        <p style="margin: 4px 0; font-size: 14px; color: #fafafa;"><strong>Department:</strong> ${safeDeptName}</p>
        <p style="margin: 4px 0; font-size: 14px; color: #fafafa;"><strong>Eligible Email:</strong> <code style="background: #292524; padding: 2px 6px; border-radius: 4px; color: #fbbf24;">${safeStudentEmail}</code></p>
      </div>
      <p style="color: #d6d3d1; font-size: 14px; line-height: 1.6; margin-bottom: 24px;">
        To activate your student account, complete your registration by setting your password and verifying your email with a 6-digit code.
      </p>
      <div style="margin-top: 24px;">
        <a href="${safeRegisterUrl}" style="display: inline-block; background: #d97706; color: #ffffff; padding: 12px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 14px;">Complete Student Registration</a>
      </div>
      <p style="color: #78716c; font-size: 12px; margin-top: 28px; border-top: 1px solid #292524; padding-top: 16px;">
        This invitation link is valid for 7 days. If you did not anticipate this invite, please disregard this email.
      </p>
    </div>
  `;

  if (!isBrevoConfigured || SKIP_EMAIL) {
    console.log('\n======================================================');
    console.log('✉️  [BREVO MODE: SIMULATED STUDENT INVITATION EMAIL]');
    console.log(`   To:           ${studentEmail}`);
    console.log(`   Invited By:   ${hodName}`);
    console.log(`   Department:   ${departmentName}`);
    console.log(`   College:      ${collegeName}`);
    console.log(`   Register URL: ${safeRegisterUrl}`);
    console.log('======================================================\n');
    return {
      sent: true,
      mode: 'brevo_simulated',
      message: `Student invitation simulated for ${studentEmail}.`,
    };
  }

  // 1. Primary: Brevo REST API
  if (process.env.BREVO_API_KEY) {
    try {
      const res = await sendViaBrevoApi({
        toEmail: studentEmail,
        toName: studentEmail,
        subject: emailSubject,
        htmlContent,
      });
      console.log(`✓ Brevo API invitation dispatched to student ${studentEmail} (${res?.messageId || 'OK'})`);
      return {
        sent: true,
        mode: 'brevo_live',
        message: 'Student invitation successfully dispatched via Brevo API.',
        messageId: res?.messageId,
      };
    } catch (apiErr) {
      console.warn('Brevo REST API student invite failed, attempting SMTP fallback:', apiErr.message);
    }
  }

  // 2. Secondary: Brevo SMTP
  try {
    const transporter = getTransporter();
    const info = await transporter.sendMail({
      from: EMAIL_FROM,
      to: studentEmail,
      subject: emailSubject,
      html: htmlContent,
      attachments: fs.existsSync(LOGO_PATH)
        ? [{ filename: 'logo.png', path: LOGO_PATH, cid: 'logo.png' }]
        : [],
    });
    console.log(`✓ Brevo SMTP invitation dispatched to student ${studentEmail} (${info?.messageId || 'OK'})`);
    return {
      sent: true,
      mode: 'brevo_live',
      message: 'Student invitation successfully dispatched via Brevo SMTP.',
      messageId: info?.messageId,
    };
  } catch (smtpErr) {
    console.error('All transmission channels failed for student invite:', smtpErr);
    throw new Error(`Failed to deliver student invitation email to ${studentEmail}: ${smtpErr.message}`);
  }
};

/**
 * Send 6-digit OTP verification code email.
 */
const sendVerificationOtpEmail = async ({ email, fullName, otpCode }) => {
  const isBrevoConfigured = Boolean(
    process.env.BREVO_API_KEY ||
      (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS)
  );

  const safeName = escapeHtml(fullName || 'User');
  const safeEmail = escapeHtml(email);
  const emailSubject = `${otpCode} is your BinariKode verification code`;

  // Render each OTP digit in its own dedicated, fixed-width boxed cell so numbers can never overflow the box
  const otpDigits = String(otpCode || '').slice(0, 6).split('');
  const digitsCellsHtml = otpDigits
    .map(
      (digit) => `
        <td style="width: 42px; height: 50px; background: #26221f; border: 1.5px solid #d97706; border-radius: 8px; text-align: center; vertical-align: middle; font-family: 'Courier New', Courier, monospace; font-size: 26px; font-weight: 700; color: #fbbf24; line-height: 50px; padding: 0;">
          ${escapeHtml(digit)}
        </td>`
    )
    .join('');

  const htmlContent = `
    <div style="font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 580px; margin: auto; background: #141210; color: #fafafa; border-radius: 12px; padding: 40px; border: 1px solid #292524;">
      ${getEmailHeaderHtml('Identity &amp; Account Verification')}
      <h3 style="color: #ffffff; margin-bottom: 12px;">Confirm Your Email Address</h3>
      <p style="color: #d6d3d1; font-size: 14px; line-height: 1.6;">
        Hi ${safeName}, please enter the 6-digit verification code below to verify your email (<code style="background: #292524; padding: 2px 6px; border-radius: 4px; color: #fbbf24;">${safeEmail}</code>) and activate your BinariKode account:
      </p>
      <div style="background: #1c1917; border: 1px solid #44403c; border-radius: 12px; padding: 26px 14px; text-align: center; margin: 24px 0; box-sizing: border-box; max-width: 100%;">
        <p style="margin: 0 0 16px 0; font-size: 11px; color: #a8a29e; text-transform: uppercase; letter-spacing: 0.1em; font-weight: 600;">
          Your 6-Digit Verification Code
        </p>
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center" style="margin: 0 auto; border-collapse: separate; border-spacing: 6px;">
          <tr>
            ${digitsCellsHtml}
          </tr>
        </table>
        <p style="margin: 16px 0 0 0; font-size: 12px; color: #a8a29e;">
          Valid for <strong>10 minutes</strong> &bull; Single-use security code
        </p>
      </div>
      <p style="color: #a8a29e; font-size: 13px; line-height: 1.5;">
        For your security, never share this code with anyone. BinariKode administrators will never ask for your verification code.
      </p>
      <p style="color: #78716c; font-size: 12px; margin-top: 28px; border-top: 1px solid #292524; padding-top: 16px;">
        If you did not initiate this registration, please safely ignore this email.
      </p>
    </div>
  `;

  if (!isBrevoConfigured || SKIP_EMAIL) {
    console.log('\n======================================================');
    console.log('✉️  [BREVO MODE: SIMULATED OTP VERIFICATION EMAIL]');
    console.log(`   To:         ${email}`);
    console.log(`   User:       ${fullName}`);
    console.log(`   OTP Code:   ${otpCode}`);
    console.log(`   Expires in: 10 minutes`);
    console.log('======================================================\n');
    return {
      sent: true,
      mode: 'brevo_simulated',
      message: `OTP verification simulated for ${email}.`,
    };
  }

  // 1. Primary: Brevo REST API
  if (process.env.BREVO_API_KEY) {
    try {
      const res = await sendViaBrevoApi({
        toEmail: email,
        toName: fullName || email,
        subject: emailSubject,
        htmlContent,
      });
      console.log(`✓ Brevo API OTP dispatched to ${email} (${res?.messageId || 'OK'})`);
      return {
        sent: true,
        mode: 'brevo_live',
        message: 'OTP verification successfully dispatched via Brevo API.',
        messageId: res?.messageId,
      };
    } catch (apiErr) {
      console.warn('Brevo REST API OTP failed, attempting SMTP fallback:', apiErr.message);
    }
  }

  // 2. Secondary: Brevo SMTP
  try {
    const transporter = getTransporter();
    const info = await transporter.sendMail({
      from: EMAIL_FROM,
      to: email,
      subject: emailSubject,
      html: htmlContent,
      attachments: fs.existsSync(LOGO_PATH)
        ? [{ filename: 'logo.png', path: LOGO_PATH, cid: 'logo.png' }]
        : [],
    });
    console.log(`✓ Brevo SMTP OTP dispatched to ${email} (${info?.messageId || 'OK'})`);
    return {
      sent: true,
      mode: 'brevo_live',
      message: 'OTP verification successfully dispatched via Brevo SMTP.',
      messageId: info?.messageId,
    };
  } catch (smtpErr) {
    console.error('All transmission channels failed for OTP verification:', smtpErr);
    throw new Error(`Failed to deliver OTP verification email to ${email}: ${smtpErr.message}`);
  }
};

/**
 * Generic notification email (used by the notification service for important events).
 */
const sendNotificationEmail = async ({ toEmail, toName, title, body, link }) => {
  if (SKIP_EMAIL) return;
  const url = link && link.startsWith('/') ? `${BASE_URL}${link}` : BASE_URL;
  const subject = title;
  const htmlContent = `
    <div style="font-family: Inter, sans-serif; max-width: 560px; margin: auto; background: #141210; color: #fafafa; border-radius: 12px; padding: 40px; border: 1px solid #292524;">
      ${getEmailHeaderHtml('Notification')}
      <h3 style="color: #ffffff; margin-bottom: 12px;">${escapeHtml(title)}</h3>
      <p style="color: #d6d3d1; font-size: 14px; line-height: 1.6; margin-bottom: 24px;">${escapeHtml(body || '')}</p>
      <a href="${url}" style="display: inline-block; background: #d97706; color: #ffffff; padding: 12px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 14px;">Open BinariKode</a>
      <p style="color: #71717a; font-size: 12px; margin-top: 24px;">You can turn off email notifications in your Notifications settings.</p>
    </div>
  `;
  if (process.env.BREVO_API_KEY) {
    try {
      await sendViaBrevoApi({ toEmail, toName, subject, htmlContent });
      return;
    } catch (err) {
      console.warn('Brevo notification email failed, falling back to SMTP:', err.message);
    }
  }
  const transporter = getTransporter();
  await transporter.sendMail({
    from: EMAIL_FROM,
    to: toEmail,
    subject,
    html: htmlContent,
    attachments: fs.existsSync(LOGO_PATH) ? [{ filename: 'logo.png', path: LOGO_PATH, cid: 'logo.png' }] : [],
  });
};

/**
 * Send 6-digit password reset OTP email (always sent, ignores DEV_SKIP_EMAIL_VERIFY).
 */
const sendPasswordResetOtpEmail = async ({ email, fullName, otpCode }) => {
  const subject = `${otpCode} is your BinariKode password reset code`;
  const htmlContent = `
    <div style="font-family: Inter, sans-serif; max-width: 560px; margin: auto; background: #141210; color: #fafafa; border-radius: 12px; padding: 40px; border: 1px solid #292524;">
      ${getEmailHeaderHtml('Security &amp; Password Recovery')}
      <h3 style="color: #ffffff; margin-bottom: 12px;">Reset your password</h3>
      <p style="color: #d6d3d1; font-size: 14px; line-height: 1.6;">Hi ${escapeHtml(fullName || 'User')}, use this code to reset your password:</p>
      <p style="font-family: 'Courier New', monospace; font-size: 32px; font-weight: 700; letter-spacing: 8px; color: #fbbf24; text-align: center; background: #1c1917; border: 1px solid #44403c; border-radius: 12px; padding: 20px; margin: 24px 0;">${escapeHtml(otpCode)}</p>
      <p style="color: #a8a29e; font-size: 12px;">Valid for 10 minutes and single-use. If you did not request this, ignore this email and your password will stay unchanged.</p>
    </div>
  `;
  if (process.env.BREVO_API_KEY) {
    try {
      await sendViaBrevoApi({ toEmail: email, toName: fullName, subject, htmlContent });
      return;
    } catch (err) {
      console.warn('Brevo reset OTP email failed, falling back to SMTP:', err.message);
    }
  }
  await getTransporter().sendMail({
    from: EMAIL_FROM,
    to: email,
    subject,
    html: htmlContent,
    attachments: fs.existsSync(LOGO_PATH) ? [{ filename: 'logo.png', path: LOGO_PATH, cid: 'logo.png' }] : [],
  });
};

module.exports = {
  sendPasswordResetOtpEmail,
  sendNotificationEmail,
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendOrganizationWelcomeEmail,
  sendHodCredentialsEmail,
  sendTeacherInvitationEmail,
  sendStudentInvitationEmail,
  sendVerificationOtpEmail,
};
