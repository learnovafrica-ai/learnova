// Rebuilds the lesson text of a thin course from tools/deep/<id>.txt (40 lines: level 1 topic 1 .. level 4 topic 10).
// Line format: basics ~ why ~ step1;step2;step3 ~ example ~ common mistake ~ try it today ~ remember [~ jobs and money on the last topic of each level]
// A line "KEEP" (or "KEEP ~ jobs") leaves the existing text (used for practical activities). Titles and quiz rows are never changed.
// Lessons use only <b>, <i>, <br>; no pipe character (it separates quiz answers).
var fs=require('fs'),path=require('path');
var file=path.join(__dirname,'..','public','new-courses.json');
var d=JSON.parse(fs.readFileSync(file,'utf8'));
var ids=process.argv.slice(2).map(Number);
ids.forEach(function(id){
  var c=d.find(function(x){return x.id===id});if(!c)throw new Error('no course '+id);
  var lines=fs.readFileSync(path.join(__dirname,'deep',id+'.txt'),'utf8').split('\n').filter(function(l){return l.trim()});
  if(lines.length!==40)throw new Error(id+': need 40 lines, got '+lines.length);
  lines.forEach(function(line,n){
    var L=Math.floor(n/10),T=n%10,row=c.levels[L][T],f=line.split(' ~ ').map(function(x){return x.trim()});
    var last=T===9,html;
    if(f[0]==='KEEP'){html=row[1].split('<br><br><b>Jobs and money</b>')[0];if(last&&f[1])html+='<br><br><b>Jobs and money</b><br>'+f[1]}
    else{
      var need=last?8:7;if(f.length!==need)throw new Error(id+' L'+(L+1)+'T'+(T+1)+': expected '+need+' fields, got '+f.length);
      html='<br><b>The basics</b><br>'+f[0]+'<br><br><b>Why it matters</b><br>'+f[1]+'<br><br><b>Step by step</b><br>'+f[2].split(';').map(function(s,i){return (i+1)+'. '+s.trim()}).join('<br>')+'<br><br><b>Example</b><br>'+f[3]+'<br><br><b>Common mistake</b><br>'+f[4]+'<br><br><b>Try it today</b><br>'+f[5]+'<br><br><b>Remember:</b> '+f[6];
      if(last)html+='<br><br><b>Jobs and money</b><br>'+f[7];
    }
    if(html.indexOf('|')>-1)throw new Error(id+' pipe in L'+(L+1)+'T'+(T+1));
    row[1]=html;
  });
  console.log('rebuilt',id,c.t);
});
fs.writeFileSync(file,JSON.stringify(d));
