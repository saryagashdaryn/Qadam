# Тілектерді тікелей формадан оқу

Іске қосылды. Google Apps Script арнасы:
https://script.google.com/macros/s/AKfycbxcdk4qvK7qyiEi40oA87CG9CtZrh98Z1KxmGvx3_MGgc11du0Hty5tQGooG4ksetJI7w/exec

`live-feed-client.js` келісілген жария тілектерді осы арнадан алады. Сайт ашылғанда және әр 30 секунд сайын тексереді; нақты кідіріс Google жауабы мен браузердің белсенділігіне байланысты.

Тек id, name, role, message, created_at беріледі. Барлық келісімді тілектер көрсетіледі, санға шектеу жоқ. Қатысушылардың мәтіні React арқылы мәтін ретінде шығарылады. Арна қатесі бұрын жүктелген тілектерді тазаламайды. Алғашқы жүктеуде арна қолжетімсіз болса, wishes.json сақтық көшірмесі оқылады; оны сағат сайынғы тапсырма жаңартады.

Apps Script коды: [Code.gs](./Code.gs). Иесі жариялаған жоба Execute as: Me, Who has access: Anyone режимінде жұмыс істейді. Кодты өзгерткенде жаңа deployment version таңдау керек.

Ресми құжаттар:
- https://developers.google.com/apps-script/guides/web
- https://developers.google.com/apps-script/guides/content
