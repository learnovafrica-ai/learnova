// Builds a sectioned lesson (HTML) following the learnOVA teaching framework.
// Lessons are shown as HTML, so only <b>, <i> and <br> are used. Never use the pipe character (it separates quiz answers).
exports.S=function(o){
  var h='<br><b>The basics</b><br>'+o.b+
  '<br><br><b>Why it matters</b><br>'+o.w+
  '<br><br><b>Step by step</b><br>'+o.s.map(function(x,i){return (i+1)+'. '+x}).join('<br>')+
  '<br><br><b>Example</b><br>'+o.e+
  '<br><br><b>Common mistake</b><br>'+o.m+
  '<br><br><b>Go deeper</b><br>'+o.d+
  '<br><br><b>Try it today</b><br>'+o.t+
  '<br><br><b>Think about it</b><br>'+o.k+
  '<br><br><b>Remember:</b> '+o.r;
  if(h.indexOf('|')>-1)throw new Error('pipe in lesson');return h};
// Practical (activity) lesson: starts with @ so the app asks for a report.
exports.P=function(o){
  var h='@<br><b>Your task</b><br>'+o.t+
  '<br><br><b>Step by step</b><br>'+o.s.map(function(x,i){return (i+1)+'. '+x}).join('<br>')+
  '<br><br><b>What to write in your report</b><br>'+o.r+
  '<br><br><b>If it gets hard</b><br>'+o.h+(o.j?'<br><br><b>Jobs and money</b><br>'+o.j:'');
  if(h.indexOf('|')>-1)throw new Error('pipe in lesson');return h};
