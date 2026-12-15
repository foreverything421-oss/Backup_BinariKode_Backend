process.env.NODE_ENV='test';
process.env.DISABLE_BULLMQ='true';
const {test,after}=require('node:test');
const assert=require('node:assert/strict');
const mongoose=require('mongoose');
const uri=process.env.COMPANY_TEST_MONGODB_URI;
const local=Boolean(uri&&/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/?$/.test(uri));
const Company=require('../src/models/Company');
const MasterQuestion=require('../src/models/MasterQuestion');
const Question=require('../src/models/Question');
const {runWithTenantContext,runAsPlatform}=require('../src/shared/context/tenantContext');
const catalog=require('../src/student/features/problem-catalog/services/sharedCatalog.service');
const {companyMapForMasters}=require('../src/student/features/problem-catalog/services/companyCatalog.service');

after(async()=>{if(mongoose.connection.readyState)await mongoose.disconnect();
  try{require('../src/shared/config/redis').redis.disconnect();}catch{}});

test('company references, combined filters, pagination, tenant isolation and protected case disclosure',
  {skip:!local},async()=>{
    await mongoose.connect(uri,{dbName:`company_catalog_${process.pid}_${Date.now()}`,directConnection:true,autoIndex:false});
    await Company.collection.createIndex({slug:1},{unique:true});
    const [google,atlassian]=await runAsPlatform(()=>Company.create([
      {name:'Google',slug:'google',sourceReference:'sheet:google'},
      {name:'Atlassian',slug:'atlassian',sourceReference:'sheet:atlassian'},
    ]));
    await assert.rejects(runAsPlatform(()=>Company.create({name:'Other Google',slug:'google',sourceReference:'sheet:duplicate'})));
    const assoc=(company)=>[{companyId:company._id,source:'reported_historical',sourceReference:'sheet:local-test',observedAt:new Date()}];
    const make=(masterQuestionId,title,company,extra={})=>({masterQuestionId,slug:masterQuestionId.slice(3),title,
      description:'An original question for company catalog integration testing.',difficulty:'Medium',kind:'programming',
      tags:['array'],status:'published',publicationState:'legacy_grandfathered',accessClass:'public_practice',
      companyAssociations:assoc(company),testCases:[{input:'secret-input',expectedOutput:'secret-output',disclosure:'protected',isHidden:true}],
      ...extra});
    await runAsPlatform(()=>MasterQuestion.create([
      make('mq_company-test-a','Array Alpha',google),make('mq_company-test-b','Array Beta',google),
      make('mq_company-test-c','Tree Gamma',atlassian,{tags:['tree']}),
      make('mq_company-test-reserved','Reserved Secret',google,{accessClass:'reserved_assessment'}),
    ]));
    const collegeId=new mongoose.Types.ObjectId(),otherCollege=new mongoose.Types.ObjectId();
    await runAsPlatform(()=>Question.collection.insertOne({collegeId:otherCollege,title:'Foreign Faculty',slug:'foreign-faculty',
      status:'published',createdBy:new mongoose.Types.ObjectId(),tags:['array'],difficulty:'Medium'}));
    const student={_id:new mongoose.Types.ObjectId(),collegeId};
    const query={companies:'google',tag:'array',difficulty:'Medium',page:1,limit:1};
    const first=await runWithTenantContext({collegeId},()=>catalog.list(student,query));
    const second=await runWithTenantContext({collegeId},()=>catalog.list(student,{...query,page:2}));
    assert.equal(first.pagination.total,2);assert.equal(first.questions.length,1);
    assert.equal(second.questions.length,1);
    assert.notEqual(first.questions[0]._id,second.questions[0]._id);
    for(const row of [...first.questions,...second.questions]){
      assert.deepEqual(row.companies.map(c=>c.slug),['google']);
      assert.equal(JSON.stringify(row).includes('secret-input'),false);
      assert.equal(JSON.stringify(row).includes('secret-output'),false);
      assert.equal(row.isFaculty,false);
    }
    const noMatch=await runWithTenantContext({collegeId},()=>catalog.list(student,{companies:'unknown',limit:10}));
    assert.equal(noMatch.pagination.total,0);
    const other=await runWithTenantContext({collegeId},()=>catalog.list(student,{companies:'atlassian',limit:10}));
    assert.deepEqual(other.questions.map(q=>q._id),['mq_company-test-c']);
    const map=await companyMapForMasters(['mq_company-test-a','mq_company-test-reserved']);
    assert.equal(map.get('mq_company-test-a')?.length,1);
    assert.equal(map.has('mq_company-test-reserved'),false);
  });
