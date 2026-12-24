// Stands in for the phone while the page is tried in a browser. The test harness gives it __pdf, __png, __put, __picture and __log.
window.Native = {
  load: () => localStorage.getItem('state') || '', save: s => { localStorage.setItem('state', s); return true; }, wasGood: () => localStorage.setItem('older', localStorage.getItem('state')), loadOlder: () => localStorage.getItem('older') || '', textSize: () => 1, language: l => __log('language ' + l), asked: () => '',
  picture: (id, data) => { __picture(id, data); }, keepPictures: (a, b) => __log('keep ' + a),
  pdf: (call, name, post) => __pdf(name, post).then(ok => phone.done(call, ok, '')), png: (call, from, to) => __png(from, to).then(ok => phone.done(call, ok, '')), put: (call, name, mime, data) => __put(name, data).then(ok => phone.done(call, ok, '')),
  open: (call, names) => { __log('open ' + names); phone.done(call, true, ''); }, send: (call, names, subject) => { __log('send ' + names.replace(/\n/g, ' + ') + ' | ' + subject); phone.done(call, true, ''); },
  remind: (id, when, title, text) => __log('remind ' + new Date(when).toISOString() + ' ' + title + ' | ' + text), forget: id => __log('forget'), askToNotify: () => __log('askToNotify')
};
