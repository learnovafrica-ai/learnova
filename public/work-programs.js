/* Work tab: company programmes and career guides. Uses esc2, att, wapi, werr, toast and $ from the app. */
(function(){
  /* Well-known programmes, linked to the organiser's own page. Last checked: 31 December 2026. */
  var LIST=[
    ['MTN Global Graduate Development Programme','MTN','Paid graduate programme for top graduates across MTN\u2019s markets in Africa and the Middle East, with training and job rotation.','https://group.mtn.com/careers/graduate-programme'],
    ['Graduate Trainee Programme: Ghana','SEO Africa','For final-year university students in Ghana with First Class or Second Class Upper. The 2026 applications ran from March to April.','https://seo-africa.org/our-programmes/graduate-trainee-programme-ghana'],
    ['Internship Programme','African Development Bank','Internships for young Africans at the Bank. It opens in set sessions, so check the eligibility rules and dates.','https://www.afdb.org/en/about/careers/internship-programme'],
    ['Next Generation Internship Programme','WACSI','Internship for fresh graduates and early-career people from selected West and Central African countries, including Ghana. The first 2027 round has closed.','https://wacsi.org/'],
    ['Youth entrepreneurship programmes','NEIP Ghana','Training, incubation and funding support for young business owners. Each programme opens and closes separately.','https://neip.gov.gh/']
  ];
  function ext(u,t){return '<a class="mini" style="text-decoration:none;display:inline-block" target="_blank" rel="noopener noreferrer" href="'+att(u)+'">'+t+'</a>'}
  function card(title,by,desc,foot){return '<div class="course"><div class="cb"><h3>'+esc2(title)+'</h3><div class="meta">'+esc2(by)+'</div><div style="margin-bottom:10px;line-height:1.5">'+esc2(desc)+'</div>'+foot+'</div></div>'}
  function company(x){
    var foot=(x.deadline?'<div class="meta">Apply by '+esc2(x.deadline)+'</div>':'');
    if(x.link)foot+=ext(x.link,'Apply on their site');
    else if(x.mine)foot+='<span class="mute">Your programme. Applications arrive in your messages.</span>';
    else if(x.applied)foot+='<span class="tag ok">Applied</span>';
    else foot+='<textarea id="m-'+x.code+'" class="fld" rows="2" aria-label="Message" placeholder="Why you are a good fit"></textarea><button class="mini" data-apply="'+x.code+'">Apply with my portfolio</button>';
    return card(x.title,x.org||x.by,x.desc,foot);
  }
  var FORM='<h3>Are you a company?</h3><div class="lesson">Share your internship, training or graduate programme. It appears here after the learnOVA team approves it. Programmes must be free to apply.</div>'+
    '<input id="po" class="fld" maxlength="80" placeholder="Company or organisation name" aria-label="Company name">'+
    '<input id="pt" class="fld" maxlength="100" placeholder="Programme title" aria-label="Programme title">'+
    '<textarea id="pd" class="fld" rows="4" maxlength="1000" placeholder="Who can apply, what they get, where and how long" aria-label="Programme details"></textarea>'+
    '<input id="pl" class="fld" type="url" placeholder="Application link (optional, https://...)" aria-label="Application link">'+
    '<label class="mute" for="pe" style="display:block">Closing date (optional)</label><input id="pe" class="fld" type="date">'+
    '<input id="pco" class="fld" maxlength="100" placeholder="Contact email or phone" aria-label="Contact">'+
    '<button class="btn" data-ppost="1">Submit for approval</button>';
  window.wprog=function(){
    var b=$('wb'),fixed=LIST.map(function(p){return card(p[0],p[1],p[2],ext(p[3],'Official page'))}).join('');
    function draw(mine){
      if(WT!=='prog')return;
      b.innerHTML='<div class="lesson">Always apply on the organiser\u2019s own page or here. A real programme never asks you to pay to apply.</div>'+
        (mine.length?'<h3>From companies on learnOVA</h3>'+mine.map(company).join(''):'')+'<h3>Programmes to watch</h3>'+fixed+FORM;
    }
    wapi('/api/jobs/list').then(function(d){draw(d.jobs.filter(function(x){return x.type==='programme'}))}).catch(function(){draw([])});
  };
  window.wtrain=function(){
    $('wb').innerHTML=card('Trainings and workshops for companies','learnOVA for teams','Want your staff trained? Tell us the topic, the number of people and when, and we will get back to you with a plan and a price.','<a class="btn" style="text-decoration:none;display:block;text-align:center" href="/training.html">Request a training</a>');
  };
  function sec(t,items){return '<details class="lesson"><summary style="cursor:pointer;font-weight:700">'+t+'</summary><ul style="padding-left:18px;line-height:1.6">'+items.map(function(i){return '<li>'+i+'</li>'}).join('')+'</ul></details>'}
  window.LNPROGRAMMES=LIST;
  window.wguides=function(el){
    (el||$('wb')).innerHTML='<h3>Getting a job</h3>'+
      sec('1. Get ready',['Pick one or two kinds of work to aim for.','Finish a course in that area and do its practical tasks.','Publish your portfolio on the Portfolio page.'])+
      sec('2. Write your CV',['Keep it to one or two pages.','Put your contacts, a short summary, skills, projects, education and experience.','Change the summary and skills to match each job. Only write what is true.'])+
      sec('3. Apply',['Read the whole advert and follow its instructions.','Write a short message: the role, why you fit, and one example of your work.','Keep a list of where and when you applied, and follow up politely.'])+
      sec('4. Interview',['Learn what the organisation does.','Practise answers using a real example: the situation, what you did and the result.','Prepare two questions to ask them.'])+
      sec('5. Freelancing',['Start with one clear service.','Agree the price, deadline and number of changes in writing.','Ask happy clients for a review.'])+
      sec('6. Avoid scams',['Do not pay to apply, for an interview or to get a job.','Never share your password, PIN or a code sent to your phone.','Check that the company is real before sending ID documents.'])+
      '<h3>Starting a small business in Ghana</h3>'+
      sec('1. Test your idea',['Ask likely customers what they need and what they would pay.','Sell a small version first before spending much money.','Write down your costs, price and expected profit.'])+
      sec('2. Choose a type',['<b>Sole proprietorship (business name):</b> one owner, simpler and cheaper. You are personally responsible for the debts.','<b>Company limited by shares:</b> a separate legal body, with more paperwork and yearly filings.'])+
      sec('3. Register a business name',['Have your Ghana Card ready. For individuals its number is also your tax number (TIN).','Check that your name is available with the Office of the Registrar of Companies (ORC).','Fill in and sign Form A, submit it and pay. ORC lists GHS 130 (VIP service is extra).','Renew the name every year. ORC lists GHS 70.'])+
      sec('4. Register a company',['Check the name, then complete the company registration form.','You need at least two directors, a secretary, share details and the beneficial owners.','Include a consent letter from a licensed chartered accountant (your auditor).','ORC lists GHS 585 for incorporation and filing.','File annual returns with financial statements: first after 18 months, then every year.'])+
      sec('5. After registering',['Open a separate bank or mobile money account for the business.','Record every sale and expense.','Ask the Ghana Revenue Authority which taxes apply to you, and your local assembly about permits.'])+
      '<p class="mute">Fees were taken from ORC\u2019s website in December 2026 and can change. Confirm before you pay.</p>'+
      ext('https://orc.gov.gh/service/business-registration/','ORC: business names')+' '+ext('https://orc.gov.gh/service-incorporation-of-company-limited-by-shares.php','ORC: companies');
  };
  document.addEventListener('click',function(e){
    var t=e.target.closest&&e.target.closest('[data-ppost]');if(!t)return;
    t.disabled=true;
    wapi('/api/jobs/post',{type:'programme',org:$('po').value,title:$('pt').value,desc:$('pd').value,link:$('pl').value.trim(),deadline:$('pe').value,contact:$('pco').value})
      .then(function(){toast('Submitted. It goes live after approval.');wload()}).catch(function(x){t.disabled=false;toast(x.message)});
  });
})();
