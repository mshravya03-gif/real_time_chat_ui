/* Final v2: Emoji sidebar picker (emoji-picker-element), PFP upload, sample chats, drafts+history persistence, scrollTo, moment.js, jQuery events and mock AJAX */

(function($){
  const KEY_HISTORY = 'rtchat_history_v3';
  const KEY_DRAFTS = 'rtchat_drafts_v3';
  const KEY_PFP = 'rtchat_pfp_v3';
  const KEY_SELECTED = 'rtchat_selected_v3';

  // sample data
  const sampleContacts = [
    {id:'alex', name:'Alex Rider', avatar:'https://i.pravatar.cc/100?img=5', online:true},
    {id:'mia', name:'Mia Lopez', avatar:'https://i.pravatar.cc/100?img=12', online:true},
    {id:'sam', name:'Sam B', avatar:'https://i.pravatar.cc/100?img=32', online:false},
    {id:'noah', name:'Noah Chen', avatar:'https://i.pravatar.cc/100?img=45', online:true},
    {id:'sara', name:'Sara K', avatar:'https://i.pravatar.cc/100?img=66', online:false}
  ];

  const sampleHistory = {
    alex:[
      {id:1,from:'them',text:'Hey — did you see the mockups?',time:Date.now()-1000*60*60*5},
      {id:2,from:'me',text:'Yes. Pushing updates now 👍',time:Date.now()-1000*60*60*4}
    ],
    mia:[
      {id:1,from:'them',text:'Lunch tomorrow? 🍝',time:Date.now()-1000*60*60*24},
      {id:2,from:'me',text:'Sounds good — 1pm.',time:Date.now()-1000*60*60*23}
    ],
    sam:[
      {id:1,from:'them',text:'Uploaded the files.',time:Date.now()-1000*60*60*48}
    ],
    noah:[
      {id:1,from:'them',text:'Game tonight? 🎮',time:Date.now()-1000*60*60*6},
      {id:2,from:'me',text:'I am in!',time:Date.now()-1000*60*60*5.5}
    ],
    sara:[
      {id:1,from:'them',text:'Happy birthday! 🎉',time:Date.now()-1000*60*60*24*2}
    ]
  };

  // state
  let contacts = sampleContacts.slice();
  let history = JSON.parse(localStorage.getItem(KEY_HISTORY) || 'null') || sampleHistory;
  let drafts = JSON.parse(localStorage.getItem(KEY_DRAFTS) || 'null') || {};
  let selected = localStorage.getItem(KEY_SELECTED) || contacts[0].id;

  // refs
  const $contacts = $('#contacts');
  const $messages = $('#messages');
  const $messageInput = $('#message-input');
  const $sendBtn = $('#send-btn');
  const $toggleEmoji = $('#toggle-emoji');
  const $emojiPanel = $('#emoji-panel');
  const $imgBtn = $('#img-btn');
  const $imgInput = $('#img-input');
  const $contactSearch = $('#contact-search');
  const $messageSearch = $('#message-search');
  const $typing = $('#typing-indicator');
  const $chatUsername = $('#chat-username');
  const $chatAvatar = $('#chat-avatar');
  const $chatStatus = $('#chat-status');
  const $changePfpBtn = $('#change-pfp-btn');
  const $pfpPicker = $('#pfp-picker');
  const $myPfp = $('#my-pfp');

  // load saved pfp
  const savedPfp = localStorage.getItem(KEY_PFP);
  if(savedPfp) $myPfp.css('background-image','url('+savedPfp+')');

  // render contacts
  function renderContacts(filter=''){
    $contacts.empty();
    const q = (filter||'').toLowerCase();
    contacts.forEach(c=>{
      const last = (history[c.id] && history[c.id].length) ? history[c.id][history[c.id].length-1] : null;
      const preview = last ? (last.from==='me'?'You: ':'') + (last.text || '[Image]') : 'No messages yet';
      const $li = $(`
        <li class="contact" data-id="${c.id}">
          <div class="avatar medium" style="background-image:url('${c.avatar}')"></div>
          <div class="meta">
            <div class="name">${c.name}</div>
            <div class="preview">${escapeHtml(preview)}</div>
          </div>
        </li>
      `);
      if(!q || (c.name+' '+preview).toLowerCase().includes(q)) $contacts.append($li);
    });
    // attach events
    $contacts.find('.contact').on('click', function(){ selectContact($(this).data('id')); });
    highlightSelected();
  }

  function highlightSelected(){
    $contacts.find('.contact').removeClass('active').filter(`[data-id="${selected}"]`).addClass('active');
  }

  function escapeHtml(s){ return String(s||'').replace(/[&<>"']/g, m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"}[m]))}

  function selectContact(id){
    selected = id;
    localStorage.setItem(KEY_SELECTED, selected);
    const c = contacts.find(x=>x.id===id);
    $chatUsername.text(c.name);
    $chatAvatar.css('background-image','url('+c.avatar+')');
    $chatStatus.html(`<span class="dot ${c.online?'online':'offline'}"></span> ${c.online?'Online':'Offline'}`);
    highlightSelected();
    renderMessages();
    // load draft
    $messageInput.val(drafts[selected]||'');
    autoresize($messageInput[0]);
  }

  function renderMessages(){
    $messages.empty();
    const list = history[selected] || [];
    list.forEach(m=>{
      const side = m.from==='me' ? 'out' : 'in';
      const $m = $(`<div class="msg ${side}"></div>`);
      if(m.text) $m.append(`<div class="text">${escapeHtml(m.text)}</div>`);
      if(m.img) $m.append(`<img src="${m.img}" alt="image message">`);
      $m.append(`<div class="time">${moment(m.time).format('h:mm A')} · ${moment(m.time).fromNow()}</div>`);
      $messages.append($m);
    });
    setTimeout(()=> $messages.scrollTo('100%',300),50);
  }

  // send message
  function sendMessage(){
    const text = ($messageInput.val()||'').trim();
    if(!text) return;
    pushMessage(selected,'me',text,null);
    // clear input
    $messageInput.val('');
    drafts[selected]='';
    localStorage.setItem(KEY_DRAFTS, JSON.stringify(drafts));
    // mock AJAX send
    mockAjaxSend({to:selected,text}).then(()=> simulateReply(selected));
  }

  function pushMessage(cid, from, text, img){
    if(!history[cid]) history[cid]=[];
    history[cid].push({id:Date.now(),from,text,img,time:Date.now()});
    localStorage.setItem(KEY_HISTORY, JSON.stringify(history));
    renderMessages();
    renderContacts($contactSearch.val());
  }

  // mock AJAX using jQuery.ajax to a fake endpoint (demonstrates AJAX usage)
  function mockAjaxSend(payload){
    return $.ajax({
      url:'/mock/send',
      method:'POST',
      data: JSON.stringify(payload),
      contentType:'application/json',
      dataType:'json',
      timeout:1500
    }).fail(function(){ /* ignore - it's a mock */ })
    .always(function(){ return true; });
  }

  // simulate reply
  function simulateReply(cid){
    showTyping(true);
    setTimeout(()=> {
      pushMessage(cid,'them','Nice! Got it 👍',null);
      showTyping(false);
    }, 1000 + Math.random()*900);
  }

  // typing & drafts
  let draftTimer = null;
  $messageInput.on('input', function(){
    autoresize(this);
    clearTimeout(draftTimer);
    draftTimer = setTimeout(()=> {
      drafts[selected] = $messageInput.val();
      localStorage.setItem(KEY_DRAFTS, JSON.stringify(drafts));
    }, 300);
  });

  function autoresize(el){ el.style.height='auto'; el.style.height = (el.scrollHeight)+'px'; }

  // image send
  $imgBtn.on('click', ()=> $imgInput.click());
  $imgInput.on('change', function(e){
    const f = this.files && this.files[0];
    if(!f) return;
    const reader = new FileReader();
    reader.onload = function(ev){
      pushMessage(selected,'me',null,ev.target.result);
      setTimeout(()=> simulateReply(selected), 900);
    };
    reader.readAsDataURL(f);
    this.value='';
  });

  // emoji panel toggling & handling using emoji-picker-element
  $toggleEmoji.on('click', function(){
    $emojiPanel.toggleClass('show');
    // focus input when opening
    if($emojiPanel.hasClass('show')) $messageInput.focus();
  });

  // listen for emoji-click events from the emoji-picker-element
  const picker = document.querySelector('#emoji-picker');
  if(picker){
    picker.addEventListener('emoji-click', event => {
      const emoji = event.detail.unicode;
      insertAtCursor($messageInput[0], emoji);
      $messageInput.trigger('input');
    });
  }

  function insertAtCursor(field, value){
    if(!field) return;
    const start = field.selectionStart || 0;
    const end = field.selectionEnd || 0;
    const text = field.value || '';
    field.value = text.slice(0,start) + value + text.slice(end);
    field.selectionStart = field.selectionEnd = start + value.length;
    field.focus();
  }

  // send on Enter
  $messageInput.on('keydown', function(e){
    if(e.key==='Enter' && !e.shiftKey){ e.preventDefault(); sendMessage(); }
  });
  $sendBtn.on('click', sendMessage);

  // message search (within chat)
  $messageSearch.on('input', function(){
    const q = ($(this).val()||'').toLowerCase();
    if(!q){ renderMessages(); return; }
    $messages.children().each(function(){
      $(this).toggle($(this).text().toLowerCase().includes(q));
    });
  });

  // contact search
  $contactSearch.on('input', function(){ renderContacts($(this).val()); });

  // pfp change with preview and save
  $changePfpBtn.on('click', ()=> $pfpPicker.click());
  $pfpPicker.on('change', function(){
    const f = this.files && this.files[0];
    if(!f) return;
    const reader = new FileReader();
    reader.onload = function(ev){
      $myPfp.css('background-image','url('+ev.target.result+')');
      localStorage.setItem(KEY_PFP, ev.target.result);
    };
    reader.readAsDataURL(f);
    this.value='';
  });

  // typing indicator show/hide
  function showTyping(show){ if(show) $typing.removeClass('hidden'); else $typing.addClass('hidden'); }

  // initial render
  renderContacts();
  selectContact(selected);

  // expose for debug
  window.RTCHAT = {contacts, history, drafts};
})(jQuery);
