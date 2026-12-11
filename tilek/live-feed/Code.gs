// Тек жариялауға келісілген аты, санаты және тілегі беріледі.
// Google Form: 1wR9yqPHDtsagBMdiTHfUJz2hNrtXZ540l8V-dfcTPIc
const TILEK_FORM_ID = '1wR9yqPHDtsagBMdiTHfUJz2hNrtXZ540l8V-dfcTPIc';
const TILEK_CONSENT = 'Атымның, қатысушы санатымның және тілегімнің мерекелік сайтта көпшілікке жариялануына келісемін.';

function doGet(e) {
  let payload;
  try {
    const form = FormApp.openById(TILEK_FORM_ID);
    const titles = ['Атыңыз', 'Сіз кімсіз?', 'Тәуелсіздікке тілегіңіз', 'Жариялауға келісім'];
    const items = {};
    form.getItems().forEach(function(item) {
      const title = item.getTitle();
      if (titles.indexOf(title) < 0) return;
      if (items[title]) throw new Error('Duplicate question');
      items[title] = item;
    });
    titles.forEach(function(title) {
      if (!items[title]) throw new Error('Missing question');
    });
    const roleMap = {'Мұғалім':'teacher','Оқушы':'student','Ата-ана':'parent','Түлек':'alumni'};
    const wishes = [];
    form.getResponses().forEach(function(response) {
      function value(title) {
        const answer = response.getResponseForItem(items[title]);
        return answer ? answer.getResponse() : null;
      }
      const agreed = value('Жариялауға келісім');
      if (!Array.isArray(agreed) || agreed.indexOf(TILEK_CONSENT) < 0) return;
      const rawName = value('Атыңыз');
      const rawMessage = value('Тәуелсіздікке тілегіңіз');
      const rawRole = value('Сіз кімсіз?');
      const name = typeof rawName === 'string' ? rawName.trim() : '';
      const message = typeof rawMessage === 'string' ? rawMessage.trim() : '';
      const role = Object.prototype.hasOwnProperty.call(roleMap, rawRole) ? roleMap[rawRole] : '';
      const id = response.getId();
      const timestamp = response.getTimestamp();
      if (!id || !name || !message || !role || !timestamp || !Number.isFinite(timestamp.getTime())) return;
      wishes.push({id:id,name:name,role:role,message:message,created_at:timestamp.toISOString()});
    });
    wishes.sort(function(a,b) { return Date.parse(b.created_at) - Date.parse(a.created_at); });
    payload = {wishes:wishes,limit:null};
  } catch (error) {
    // Қате болса бос тілектер тізімін қайтармаймыз; сайт бұрынғысын сақтайды.
    payload = {error:'Тілектерді оқу уақытша қолжетімсіз.'};
  }
  const json = JSON.stringify(payload).replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  // Callback еркін мәтіннен алынбайды; тек бір тұрақты функцияға рұқсат.
  if (e && e.parameter && e.parameter.callback === '__tilekLiveFeed') {
    return ContentService.createTextOutput('__tilekLiveFeed(' + json + ');')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}
