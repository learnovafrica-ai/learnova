/* Calculated practice questions: 4 patterns x 400 number pairs = 1,600 per subject. Every answer is computed. */
(function(){
function N(x){return String(Math.round(x*100)/100)}
/* [topic, question(i,j), answer(i,j), working(i,j)] with i and j running from 1 to 20 */
var S={
'shs|Core Mathematics':[
 ['Simple equations',function(i,j){return 'Solve for x: '+(j+1)+'x + 7 = '+((j+1)*i+7)},function(i){return i},'Subtract 7, then divide by the number in front of x.'],
 ['Percentages',function(i,j){return 'Find '+5*i+'% of '+20*j+'.'},function(i,j){return i*j},'Divide the percentage by 100, then multiply.'],
 ['Area',function(i,j){return 'A rectangle is '+(i+20)+' cm long and '+j+' cm wide. Find its area in cm².'},function(i,j){return (i+20)*j},'Area = length × width.'],
 ['Simple interest',function(i,j){return 'Find the simple interest on GHS '+100*i+' at '+j+'% a year for 2 years, in GHS.'},function(i,j){return 2*i*j},'Interest = principal × rate × time ÷ 100.']],
'shs|Elective Mathematics':[
 ['Gradient',function(i,j){return 'Find the gradient of the line through (1, '+i+') and (3, '+(i+2*j)+').'},function(i,j){return j},'Change in y divided by change in x.'],
 ['Sequences',function(i,j){return 'An AP starts at '+i+' with common difference '+j+'. Find the 10th term.'},function(i,j){return i+9*j},'a + (n − 1)d.'],
 ['Quadratics',function(i,j){return 'Find the larger root of x² − '+(2*i+j)+'x + '+i*(i+j)+' = 0.'},function(i,j){return i+j},'Factorise into two brackets.'],
 ['Vectors',function(i,j){return 'Find the dot product of ('+i+', '+j+') and (3, 2).'},function(i,j){return 3*i+2*j},'Multiply matching parts and add.']],
'shs|Physics':[
 ['Force',function(i,j){return 'What force gives a '+i+' kg mass an acceleration of '+j+' m/s²? (N)'},function(i,j){return i*j},'F = ma.'],
 ['Speed',function(i,j){return 'A car covers '+i*(j+4)+' m in '+i+' s. Find its speed in m/s.'},function(i,j){return j+4},'Speed = distance ÷ time.'],
 ['Electricity',function(i,j){return 'A current of '+i+' A flows through '+(j+1)+' Ω. Find the voltage in V.'},function(i,j){return i*(j+1)},'V = IR.'],
 ['Energy',function(i,j){return 'Find the kinetic energy of a '+2*i+' kg object moving at '+j+' m/s. (J)'},function(i,j){return i*j*j},'KE = ½mv².']],
'shs|Chemistry':[
 ['Moles',function(i,j){return 'How many moles are in '+i*(j+10)+' g of a substance with molar mass '+(j+10)+' g/mol?'},function(i){return i},'Moles = mass ÷ molar mass.'],
 ['Mass',function(i,j){return 'Find the mass in g of '+i+' mol of a substance with molar mass '+(j+30)+' g/mol.'},function(i,j){return i*(j+30)},'Mass = moles × molar mass.'],
 ['Concentration',function(i,j){return j*i+' mol of solute is dissolved to make '+j+' dm³. Find the concentration in mol/dm³.'},function(i){return i},'Concentration = moles ÷ volume.'],
 ['Atomic structure',function(i,j){return 'An atom has mass number '+(2*i+j+1)+' and '+(i+1)+' protons. How many neutrons?'},function(i,j){return i+j},'Neutrons = mass number − protons.']],
'shs|Financial Accounting':[
 ['Gross profit',function(i,j){return 'Sales are GHS '+(100*i+3000)+' and cost of sales is GHS '+50*j+'. Find gross profit.'},function(i,j){return 100*i+3000-50*j},'Sales − cost of sales.'],
 ['Capital',function(i,j){return 'Opening capital GHS '+1000*i+', profit GHS '+100*j+', drawings GHS 50. Find closing capital.'},function(i,j){return 1000*i+100*j-50},'Opening capital + profit − drawings.'],
 ['Accounting equation',function(i,j){return 'Assets are GHS '+(500*i+3000)+' and liabilities GHS '+100*j+'. Find capital.'},function(i,j){return 500*i+3000-100*j},'Capital = assets − liabilities.'],
 ['Depreciation',function(i,j){return 'A machine costs GHS '+100*i*(j+1)+', lasts '+(j+1)+' years and has no scrap value. Find yearly straight-line depreciation.'},function(i){return 100*i},'Cost ÷ useful life.']],
'shs|Economics':[
 ['Revenue',function(i,j){return 'Price is GHS '+(i+4)+' and '+10*j+' units are sold. Find total revenue.'},function(i,j){return (i+4)*10*j},'Price × quantity.'],
 ['Costs',function(i,j){return 'Total cost of '+10*j+' units is GHS '+10*j*(i+2)+'. Find average cost.'},function(i){return i+2},'Total cost ÷ output.'],
 ['Elasticity',function(i,j){return 'Price rises '+i+'% and quantity demanded falls '+i*j+'%. Find the size of price elasticity.'},function(i,j){return j},'% change in quantity ÷ % change in price.'],
 ['National income',function(i,j){return 'C = '+100*i+', I = '+10*j+', G = 50, with no trade. Find national income.'},function(i,j){return 100*i+10*j+50},'Y = C + I + G.']],
'uni|Statistics and Probability':[
 ['Mean',function(i,j){return 'Find the mean of '+i+', '+(i+3*j)+' and '+(i+6*j)+'.'},function(i,j){return i+3*j},'Add, then divide by 3.'],
 ['Range',function(i,j){return 'Find the range of '+(i+j+30)+', '+i+' and '+(i+15)+'.'},function(i,j){return j+30},'Largest − smallest.'],
 ['Probability',function(i,j){return 'A bag has '+i+' red and '+j+' blue balls. Find the probability of red, to 2 decimal places.'},function(i,j){return i/(i+j)},'Favourable ÷ total.'],
 ['Expected value',function(i,j){return 'You win GHS '+10*i+' with probability 0.'+(j<10?'0':'')+j*1+', else nothing. Find the expected value.'},function(i,j){return 10*i*(j<10?j/100:j/100)},'Value × probability.']],
'uni|Calculus':[
 ['Derivatives',function(i,j){return 'f(x) = '+i+'x². Find f′('+j+').'},function(i,j){return 2*i*j},'f′(x) = 2ax.'],
 ['Second derivative',function(i,j){return 'f(x) = '+i+'x³. Find f″('+j+').'},function(i,j){return 6*i*j},'f″(x) = 6ax.'],
 ['Integrals',function(i,j){return 'Evaluate ∫ from 0 to '+j+' of '+2*i+'x dx.'},function(i,j){return i*j*j},'The integral is ax².'],
 ['Limits',function(i,j){return 'Find the limit of (x² − '+j*j+')/(x − '+j+') + '+i+' as x → '+j+'.'},function(i,j){return 2*j+i},'Factorise and cancel first.']],
'uni|Linear Algebra':[
 ['Determinants',function(i,j){return 'Find the determinant of [['+i+', '+j+'], [3, 5]].'},function(i,j){return 5*i-3*j},'ad − bc.'],
 ['Dot product',function(i,j){return 'u = ('+i+', 2, 1), v = (4, '+j+', 3). Find u · v.'},function(i,j){return 4*i+2*j+3},'Multiply matching parts and add.'],
 ['Eigenvalues',function(i,j){return 'Find the sum of the eigenvalues of [['+i+', 1], [2, '+j+']].'},function(i,j){return i+j},'It equals the trace.'],
 ['Matrix product',function(i,j){return 'A = [['+i+', 2], [0, 1]], B = [[3, 0], ['+j+', 1]]. Find the top-left entry of AB.'},function(i,j){return 3*i+2*j},'Row of A × column of B.']],
'uni|Microeconomics':[
 ['Equilibrium',function(i,j){return 'Qd = '+(2*(i+20)-j)+' − P and Qs = P − '+j+'. Find the equilibrium price.'},function(i){return i+20},'Set Qd = Qs.'],
 ['Marginal cost',function(i,j){return 'Total cost rises from '+100*i+' to '+(100*i+5*j)+' when output rises by 5. Find marginal cost.'},function(i,j){return j},'Change in cost ÷ change in output.'],
 ['Profit',function(i,j){return 'A firm sells '+10*j+' units at '+(i+10)+' each. Total cost is 50. Find profit.'},function(i,j){return 10*j*(i+10)-50},'Revenue − cost.'],
 ['Consumer surplus',function(i,j){return 'Demand is a straight line from price '+(i+50)+' at zero quantity. At price 50 buyers take '+2*j+' units. Find consumer surplus.'},function(i,j){return i*j},'½ × base × height.']],
'uni|Introduction to Programming':[
 ['Python arithmetic',function(i,j){return 'What does print('+i+' + '+j+' * 3) show?'},function(i,j){return i+j*3},'Multiplication comes first.'],
 ['Remainders',function(i,j){return 'What does print('+(100+i)+' % '+(j+1)+') show?'},function(i,j){return (100+i)%(j+1)},'% gives the remainder.'],
 ['Loops',function(i,j){return 't = 0\u003b for k in range('+i+'): t += '+j+'. What is t?'},function(i,j){return i*j},'The loop runs once for each number in range.'],
 ['Strings',function(i,j){return 'What is len("ab" * '+i+') + '+j+' in Python?'},function(i,j){return 2*i+j},'"ab" has 2 characters.']]
};
var done={};
function build(key){
  var out=[];
  (S[key]||[]).forEach(function(p){
    for(var i=1;i<=20;i++)for(var j=1;j<=20;j++){
      var a=p[2](i,j),step=a%1?0.07:Math.max(1,Math.round(Math.abs(a)/10)),o=[N(a)],k=1;
      [a+step,a-step,a+2*step,a-2*step,a+3*step].forEach(function(w){if(o.length<4&&(a<0||w>=0)&&o.indexOf(N(w))<0)o.push(N(w))});
      while(o.length<4){var w=N(a+3*step+(k++)*step);if(o.indexOf(w)<0)o.push(w)}
      out.push({q:p[1](i,j),right:o[0],o:o,why:p[3],tag:p[0]})}});
  return out}
window.LNGen=function(level,sub){var k=level+'|'+sub;return done[k]||(done[k]=build(k))};
window.LNGen.keys=Object.keys(S);
})();
