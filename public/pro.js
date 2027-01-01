/* Removes emoji icons from the app's own headings, buttons and labels. What people type is never touched. */
(function () {
  var RE = /(?:\p{Extended_Pictographic}[\uFE0F\u{1F3FB}-\u{1F3FF}]*(?:\u200D\p{Extended_Pictographic}\uFE0F?)*)\s*/gu;
  var SEL = 'h1,h2,h3,h4,button,label,summary,option,nav,.sech,.dk,.tag,.chip,.dcourse,.wkk,.dwork,#dash,.tiles';
  function clean() {
    try { courses.forEach(function (c) { c.e = ''; }); FREE.forEach(function (c) { c.e = ''; }); } catch (e) { }
    document.querySelectorAll(SEL).forEach(function (el) {
      var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) {
        if (n.parentNode.closest('textarea,#cmsgs,.msg,.post,[contenteditable],.pr-ico')) continue;
        var t = n.nodeValue.replace(RE, function (m) { return /^[©®™]/.test(m) ? m : ''; });
        var only = n.parentNode.childNodes.length === 1 && !t.trim();
        if (t !== n.nodeValue && !(only && n.parentNode.tagName === 'BUTTON')) n.nodeValue = t;
      }
    });
  }
  var wait = 0;
  new MutationObserver(function () { if (!wait) wait = setTimeout(function () { wait = 0; clean(); }, 150); }).observe(document.body, { childList: true, subtree: true });
  clean();
})();
