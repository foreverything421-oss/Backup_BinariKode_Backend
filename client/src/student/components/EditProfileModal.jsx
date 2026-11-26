import { useState, useRef } from 'react';
import {
  X,
  User,
  Upload,
  Link as LinkIcon,
  Check,
  AlertCircle,
  Building2,
  GraduationCap,
  Lock,
  Camera,
  Trash2,
} from 'lucide-react';
import { authService } from '@/auth/services/authService';
import { useAuth } from '@/auth/context/AuthContext';
import toast from 'react-hot-toast';

// 6 sleek preset developer avatars (DiceBear SVG / styled avatars)
const PRESET_AVATARS = [
  'https://api.dicebear.com/7.x/bottts/svg?seed=Shadow&backgroundColor=b6e3f4,c0aede,d1d4f9',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Pixel&backgroundColor=ffd5dc,ffdfbf',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Byte&backgroundColor=d1d4f9,c0aede',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix&backgroundColor=b6e3f4',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Aiden&backgroundColor=ffdfbf',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka&backgroundColor=c0aede',
];

const EditProfileModal = ({ isOpen, onClose, onProfileUpdated, currentData }) => {
  const { user, setUser, refetch } = useAuth();
  const fileInputRef = useRef(null);

  const [fullName, setFullName] = useState(currentData?.fullName || user?.fullName || '');
  const [avatar, setAvatar] = useState(currentData?.avatar || user?.avatar || '');
  const [avatarTab, setAvatarTab] = useState('presets'); // 'presets' | 'url' | 'upload'
  const [customUrl, setCustomUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG, JPG, WebP).');
      return;
    }

    // 2MB size cap
    if (file.size > 2 * 1024 * 1024) {
      setError('Image file is too large. Please select an image under 2MB.');
      return;
    }

    setError('');
    const reader = new FileReader();
    reader.onloadend = () => {
      setAvatar(reader.result);
      toast.success('Image loaded for preview.');
    };
    reader.readAsDataURL(file);
  };

  const handleApplyUrl = () => {
    const trimmed = customUrl.trim();
    if (!trimmed) {
      setError('Please enter a valid image URL.');
      return;
    }
    if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
      setError('URL must begin with http:// or https://');
      return;
    }
    setError('');
    setAvatar(trimmed);
    setCustomUrl('');
    toast.success('Avatar URL applied.');
  };

  const handleRemoveAvatar = () => {
    setAvatar('');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = fullName.trim();
    if (!trimmedName || trimmedName.length < 2) {
      setError('Full name must be at least 2 characters long.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await authService.updateProfile({
        fullName: trimmedName,
        avatar: avatar || null,
      });

      const updatedUser = res.data?.data;
      if (updatedUser) {
        setUser((prev) => ({ ...prev, ...updatedUser }));
      }
      if (refetch) refetch();
      if (onProfileUpdated) onProfileUpdated(updatedUser);

      toast.success('Profile updated successfully!');
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  const initialLetter = (fullName || 'U').charAt(0).toUpperCase();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-fade-in font-ibm-sans">
      <div className="bg-[#181614] border border-[#2e2a27] text-stone-100 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-[#292524] bg-[#141210]">
          <div>
            <h3 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
              <User size={18} className="text-amber-500" />
              Edit Student Profile
            </h3>
            <p className="text-xs text-stone-400 mt-0.5">
              Update your display name and profile picture
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-stone-800 transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto flex-1">
          {error && (
            <div className="p-3 rounded-lg bg-red-950/40 border border-red-800/60 text-red-300 text-xs flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          {/* Avatar Preview & Controls */}
          <div className="flex flex-col sm:flex-row items-center gap-5 p-4 rounded-xl bg-[#141210] border border-[#292524]">
            {/* Live Avatar Preview */}
            <div className="relative group shrink-0">
              {avatar ? (
                <img
                  src={avatar}
                  alt={fullName}
                  className="w-20 h-20 rounded-2xl object-cover border-2 border-amber-500/50 shadow-md bg-stone-900"
                  onError={() => {
                    setError('Unable to load avatar image. Please check the URL.');
                    setAvatar('');
                  }}
                />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-600 to-amber-800 text-white font-extrabold text-3xl flex items-center justify-center border-2 border-amber-500/40 shadow-md font-ibm-mono">
                  {initialLetter}
                </div>
              )}
              {avatar && (
                <button
                  type="button"
                  onClick={handleRemoveAvatar}
                  className="absolute -top-1.5 -right-1.5 p-1 bg-red-600 hover:bg-red-700 text-white rounded-full shadow-md transition-colors cursor-pointer"
                  title="Remove avatar"
                >
                  <Trash2 size={12} />
                </button>
              )}
            </div>

            <div className="flex-1 space-y-2 text-center sm:text-left">
              <h4 className="text-sm font-semibold text-stone-200">Profile Picture</h4>
              <p className="text-xs text-stone-400">
                Choose a preset avatar, paste an image link, or upload an image (PNG, JPG max 2MB).
              </p>

              {/* Avatar Source Tabs */}
              <div className="flex items-center gap-1.5 pt-1 justify-center sm:justify-start">
                <button
                  type="button"
                  onClick={() => setAvatarTab('presets')}
                  className={`px-2.5 py-1 rounded-md text-xs font-ibm-mono transition-colors cursor-pointer ${
                    avatarTab === 'presets'
                      ? 'bg-amber-600 text-white font-semibold'
                      : 'bg-stone-800 text-stone-400 hover:text-white'
                  }`}
                >
                  Presets
                </button>
                <button
                  type="button"
                  onClick={() => setAvatarTab('upload')}
                  className={`px-2.5 py-1 rounded-md text-xs font-ibm-mono transition-colors cursor-pointer ${
                    avatarTab === 'upload'
                      ? 'bg-amber-600 text-white font-semibold'
                      : 'bg-stone-800 text-stone-400 hover:text-white'
                  }`}
                >
                  Upload
                </button>
                <button
                  type="button"
                  onClick={() => setAvatarTab('url')}
                  className={`px-2.5 py-1 rounded-md text-xs font-ibm-mono transition-colors cursor-pointer ${
                    avatarTab === 'url'
                      ? 'bg-amber-600 text-white font-semibold'
                      : 'bg-stone-800 text-stone-400 hover:text-white'
                  }`}
                >
                  Image URL
                </button>
              </div>
            </div>
          </div>

          {/* Tab Specific Content */}
          {avatarTab === 'presets' && (
            <div className="space-y-2">
              <span className="text-xs text-stone-400 font-medium">Select a character preset:</span>
              <div className="grid grid-cols-6 gap-2">
                {PRESET_AVATARS.map((url, idx) => {
                  const isSelected = avatar === url;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setAvatar(url);
                        setError('');
                      }}
                      className={`relative rounded-xl overflow-hidden border-2 transition-all p-1 bg-stone-900 cursor-pointer ${
                        isSelected
                          ? 'border-amber-500 ring-2 ring-amber-500/30'
                          : 'border-stone-800 hover:border-stone-600'
                      }`}
                    >
                      <img src={url} alt={`Preset ${idx + 1}`} className="w-full h-auto aspect-square rounded-lg" />
                      {isSelected && (
                        <div className="absolute inset-0 bg-amber-500/20 flex items-center justify-center">
                          <Check size={16} className="text-amber-400 drop-shadow-md stroke-[3]" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {avatarTab === 'upload' && (
            <div className="space-y-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-4 border-2 border-dashed border-stone-700 hover:border-amber-500/70 rounded-xl bg-stone-900/60 hover:bg-stone-900 text-stone-300 flex flex-col items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Upload size={20} className="text-amber-500" />
                <span className="text-xs font-medium">Click to select an image from your device</span>
                <span className="text-[10px] text-stone-500 font-ibm-mono">Max size 2MB (PNG, JPG, WebP)</span>
              </button>
            </div>
          )}

          {avatarTab === 'url' && (
            <div className="space-y-2">
              <span className="text-xs text-stone-400 font-medium">Paste direct image URL:</span>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <LinkIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500" />
                  <input
                    type="url"
                    placeholder="https://example.com/my-photo.jpg"
                    value={customUrl}
                    onChange={(e) => setCustomUrl(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-stone-900 border border-stone-700 rounded-lg text-xs text-stone-200 placeholder:text-stone-600 focus:outline-none focus:border-amber-500 font-ibm-mono"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleApplyUrl}
                  className="px-3 py-2 bg-stone-800 hover:bg-stone-700 text-stone-200 rounded-lg text-xs font-semibold font-ibm-mono transition-colors cursor-pointer"
                >
                  Apply
                </button>
              </div>
            </div>
          )}

          {/* Full Name Input */}
          <div className="space-y-1.5">
            <label htmlFor="edit-profile-name" className="text-xs font-semibold text-stone-300">
              Full Name <span className="text-red-400">*</span>
            </label>
            <input
              id="edit-profile-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Ujjwal Tiwari"
              className="w-full px-3 py-2 bg-stone-900 border border-stone-700 rounded-lg text-sm text-white placeholder:text-stone-600 focus:outline-none focus:border-amber-500 transition-colors"
              required
              minLength={2}
              maxLength={100}
            />
          </div>

          {/* Read-Only Academic Details (Safeguards Against Tampering) */}
          <div className="p-3.5 rounded-xl bg-stone-900/60 border border-stone-800/90 space-y-2 text-xs font-ibm-mono">
            <div className="flex items-center justify-between text-stone-400 text-[11px] pb-1 border-b border-stone-800">
              <span className="flex items-center gap-1 text-stone-500">
                <Lock size={11} /> Verified College Credentials
              </span>
              <span className="text-[10px] text-stone-600">Admin Managed</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div>
                <span className="text-stone-500 block">Roll Number:</span>
                <span className="text-stone-300 font-medium truncate block">
                  {currentData?.rollNumber || user?.rollNumber || '—'}
                </span>
              </div>
              <div>
                <span className="text-stone-500 block">Email:</span>
                <span className="text-stone-300 font-medium truncate block">
                  {user?.email || '—'}
                </span>
              </div>
              <div className="col-span-2">
                <span className="text-stone-500 block">College:</span>
                <span className="text-stone-300 font-medium truncate block">
                  {currentData?.collegeName || user?.collegeName || 'Campus Platform'}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#292524]">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary btn-sm px-5 py-2 font-semibold cursor-pointer disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProfileModal;
