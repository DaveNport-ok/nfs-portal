// js/global.js
import { _supabase } from './config.js';

window.currentActiveTicketId = null;

// Встроенная надежная заглушка для аватарок вместо нестабильного via.placeholder.com
const DEFAULT_AVATAR_SVG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='34' height='34' viewBox='0 0 34 34'%3E%3Crect width='34' height='34' fill='%231a1a1a'/%3E%3Ctext x='50%25' y='54%25' dominant-baseline='middle' text-anchor='middle' fill='%23f1c40f' font-family='monospace' font-size='14' font-weight='bold'%3ED%3C/text%3E%3C/svg%3E";
const GUEST_AVATAR_SVG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='34' height='34' viewBox='0 0 34 34'%3E%3Crect width='34' height='34' fill='%231a1a1a'/%3E%3Ctext x='50%25' y='54%25' dominant-baseline='middle' text-anchor='middle' fill='%23888' font-family='monospace' font-size='14' font-weight='bold'%3EG%3C/text%3E%3C/svg%3E";

window.DEFAULT_AVATAR_SVG = DEFAULT_AVATAR_SVG;
window.GUEST_AVATAR_SVG = GUEST_AVATAR_SVG;

/**
 * Автоматически включает кнопку закрытия (крестик) во всех вызовах SweetAlert2
 */
function patchSweetAlertCloseButton() {
  if (typeof window.Swal !== 'undefined' && !window.Swal._nfsClosePatched) {
    const origFire = window.Swal.fire.bind(window.Swal);
    window.Swal.fire = function(opts, ...rest) {
      if (opts && typeof opts === 'object' && !Array.isArray(opts)) {
        return origFire({ showCloseButton: true, closeButtonAriaLabel: 'Close', ...opts }, ...rest);
      }
      return origFire(opts, ...rest);
    };
    window.Swal._nfsClosePatched = true;
  }
}
patchSweetAlertCloseButton();

/**
 * Универсальный селектор для модалок (включая кастомные на форуме/профиле)
 */
const GLOBAL_MODAL_SELECTOR = [
  '.modal',
  '[id*="Modal"]',
  '[id*="modal"]',
  '.dialog',
  '.popup',
  '.modal-box',
  '.modal-window'
].join(',');

const GLOBAL_CLOSE_BTN_SELECTOR =
  '.modal-close-btn, .support-close-btn, .close, .close-btn, .modal-close, [data-close-modal]';

function isSupportModalEl(el) {
  return Boolean(el && el.matches('[id*="supportModal"], [id*="support"].modal'));
}

function isModalVisible(el) {
  if (!el || el.classList.contains('modal-overlay') || el.classList.contains('swal2-container')) {
    return false;
  }
  const style = getComputedStyle(el);
  return (
    style.display === 'block' ||
    style.display === 'flex' ||
    el.classList.contains('active') ||
    el.classList.contains('open') ||
    el.classList.contains('show')
  );
}

window.closeModalElement = function(modal) {
  if (!modal) return;

  if (isSupportModalEl(modal) && typeof window.closeSupportModal === 'function') {
    window.closeSupportModal();
    return;
  }

  modal.style.display = 'none';
  modal.classList.remove('active', 'open', 'show');

  const overlays = document.querySelectorAll('.modal-overlay, [id*="Overlay"], [id*="overlay"]');
  const anyOpen = Array.from(document.querySelectorAll(GLOBAL_MODAL_SELECTOR)).some(isModalVisible);
  if (!anyOpen) {
    overlays.forEach((ov) => {
      if (ov.id === 'supportModalOverlay') return;
      const d = getComputedStyle(ov).display;
      if (d === 'block' || d === 'flex') ov.style.display = 'none';
    });
  }
};

function ensureGlobalModalCloseButton(modal) {
  if (!(modal instanceof HTMLElement)) return;
  if (modal.classList.contains('modal-overlay') || modal.classList.contains('swal2-popup')) return;
  if (isSupportModalEl(modal)) {
    ensureSupportCloseButton(modal);
    return;
  }

  if (modal.id === 'notifyPopup') return;

  const existing = modal.querySelector(GLOBAL_CLOSE_BTN_SELECTOR);
  if (existing) {
    existing.classList.add('modal-close-btn');
    if (!existing.textContent.trim()) existing.textContent = '×';
    if (!existing.dataset.boundGlobalClose) {
      existing.dataset.boundGlobalClose = '1';
      existing.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        window.closeModalElement(modal);
      });
    }
    return;
  }

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'modal-close-btn';
  btn.dataset.boundGlobalClose = '1';
  btn.setAttribute('aria-label', 'Close modal');
  btn.textContent = '×';
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    window.closeModalElement(modal);
  });

  modal.prepend(btn);
}

window.scanAllModals = function(root = document) {
  root.querySelectorAll(GLOBAL_MODAL_SELECTOR).forEach(ensureGlobalModalCloseButton);
};

/**
 * Вспомогательная функция для стандартизации сообщений SweetAlert2
 */
function showAlert(title, text, icon = 'info', extraConfig = {}) {
  if (typeof Swal === 'undefined') {
    alert(`${title}: ${text}`);
    return Promise.resolve();
  }
  return Swal.fire({
    title,
    text,
    icon,
    showCloseButton: true,
    closeButtonAriaLabel: 'Close',
    background: '#111',
    color: '#fff',
    confirmButtonColor: '#f1c40f',
    ...extraConfig
  });
}

/**
 * Оптимизированный расчет относительного времени
 */
function getRelativeTime(dateString) {
  if (!dateString) return '';
  const seconds = Math.floor((Date.now() - new Date(dateString).getTime()) / 1000);

  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

/**
 * Автоматическая подгрузка последнего объявления на главную страницу
 */
window.loadLatestAnnouncement = async function() {
  const titleEl = document.getElementById('homeWelcomeTitle');
  const descEl = document.getElementById('homeWelcomeDesc');
  const linkEl = document.getElementById('homeTopicLink');

  if (!titleEl && !descEl) return;

  const { data, error } = await _supabase
    .from('forum_topics')
    .select('id, title, content')
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  if (!error && data) {
    if (titleEl) titleEl.innerText = data.title;
    if (descEl) {
      const rawContent = data.content || '';
      descEl.innerText = rawContent.length > 250 ? rawContent.substring(0, 250) + '...' : rawContent;
    }
    if (linkEl) {
      linkEl.href = `topic.html?id=${data.id}`;
    }
  }
};

/**
 * Обновление счетчика непрочитанных сообщений
 */
window.updateGlobalMsgBadge = async function(supabaseClient, myId) {
  const client = supabaseClient || _supabase;
  if (!client || !myId) return;

  const { count, error } = await client
    .from('direct_messages')
    .select('id', { count: 'exact', head: true })
    .eq('receiver_id', myId)
    .eq('is_read', false);

  const badge = document.getElementById('msgBadge');
  if (badge) {
    if (!error && count > 0) {
      badge.innerText = count;
      badge.style.display = 'inline-block';
    } else {
      badge.style.display = 'none';
    }
  }
};

/**
 * Выход из аккаунта с очисткой локального кэша
 */
window.handleLogout = async function() {
  const user = window.myProfile || window.currentUserId;
  const userId = typeof user === 'object' ? user?.id : user;

  sessionStorage.removeItem('myProfile');
  sessionStorage.removeItem('last_global_online_count');
  localStorage.removeItem('driver_status');

  if (userId && typeof _supabase !== 'undefined' && !user?.isGuest) {
    await _supabase.from('profiles').update({ status: 'OFFLINE' }).eq('id', userId);
  }
  if (typeof _supabase !== 'undefined') {
    await _supabase.auth.signOut();
  }
  window.location.href = 'auth.html';
};

/**
 * Переключение видимости уведомлений
 */
window.toggleNotifyPopup = function() {
  const p = document.getElementById('notifyPopup');
  if (!p) return;

  const isGuest = !window.myProfile || window.myProfile.isGuest === true;
  if (isGuest) {
    const listEl = document.getElementById('notifyList');
    if (listEl) {
      listEl.innerHTML = `
        <div style="padding:15px; font-size:11px; color:#888; text-align:center; line-height: 1.4;">
          Notifications are only available for authorized drivers.<br>
          <a href="auth.html" style="color:#f1c40f; text-decoration:none; font-weight:bold; display:inline-block; margin-top:8px;">LOG IN</a>
        </div>`;
    }
  }
  p.style.display = p.style.display === 'block' ? 'none' : 'block';
};

/**
 * Обновление списка уведомлений
 */
window.updateFriendNotifications = async function() {
  if (typeof _supabase === 'undefined' || window.myProfile?.isGuest) return;

  const currentId = window.myProfile?.id || window.currentUserId;
  if (!currentId) return;

  const countEl = document.getElementById('notifyCount');
  const listEl = document.getElementById('notifyList');
  if (!countEl || !listEl) return;

  const { data: notifications, error } = await _supabase
    .from('notifications')
    .select('id, created_at, type, sender_name, topic_id')
    .eq('receiver_id', currentId)
    .eq('status', 'pending')
    .order('created_at', { ascending: false });

  const currentLang = localStorage.getItem('safehouse_lang') || 'en';

  if (!error && notifications && notifications.length > 0) {
    countEl.innerText = notifications.length;
    countEl.style.display = 'flex';

    const textWants = (typeof translations !== 'undefined' && translations[currentLang]?.['wants_friends'])
      ? translations[currentLang]['wants_friends']
      : 'wants to be friends';

    listEl.innerHTML = notifications.map(item => {
      const timeAgoStr = getRelativeTime(item.created_at);

      if (item.type === 'forum_reply') {
        return `
          <div class="notify-item" onclick="handleForumNotificationClick('${item.id}', '${item.topic_id}')" style="padding:10px; border-bottom:1px solid #222; color:#fff; font-size:0.8rem; cursor:pointer; background:#141414; transition:background 0.2s;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
              <span style="color:#f1c40f; font-weight:bold;">@${item.sender_name}</span>
              <span style="font-size:9px; color:#777;">${timeAgoStr}</span>
            </div>
            <div style="color:#ccc; font-size:11px;">replied to you in topic</div>
          </div>`;
      }

      return `
        <div class="notify-item" style="padding:10px; border-bottom:1px solid #222; color:#fff; font-size:0.8rem;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
            <span><b>${item.sender_name}</b> ${textWants}</span>
            <span style="font-size:9px; color:#777;">${timeAgoStr}</span>
          </div>
          <div class="notify-btns" style="display:flex; gap:5px; margin-top:5px;">
            <button class="btn-acc" onclick="respondFriend('${item.id}', 'accepted')" style="flex:1; background:#f1c40f; border:none; cursor:pointer; font-weight:bold; font-size:10px; padding:4px;">OK</button>
            <button class="btn-rej" onclick="respondFriend('${item.id}', 'rejected')" style="flex:1; background:#333; color:#fff; border:none; cursor:pointer; font-size:10px; padding:4px;">NO</button>
          </div>
        </div>`;
    }).join('');
  } else {
    countEl.style.display = 'none';
    const textNoReq = (typeof translations !== 'undefined' && translations[currentLang]?.['no_requests'])
      ? translations[currentLang]['no_requests']
      : 'There are no notifications';
    listEl.innerHTML = `<div style="padding:10px; font-size:10px; color:#444; text-align:center;">${textNoReq}</div>`;
  }
};

/**
 * Переход по уведомлению форума
 */
window.handleForumNotificationClick = async function(notificationId, topicId) {
  if (typeof _supabase !== 'undefined' && notificationId) {
    await _supabase.from('notifications').delete().eq('id', notificationId);
  }
  if (topicId && topicId !== 'undefined' && topicId !== 'null') {
    window.location.href = `topic.html?id=${topicId}`;
  } else {
    await window.updateFriendNotifications();
  }
};

/**
 * Ответ на заявку в друзья
 */
window.respondFriend = async function(reqId, status) {
  if (typeof _supabase === 'undefined') return;
  try {
    if (status === 'accepted') {
      await _supabase.from('notifications').update({ status: 'accepted' }).eq('id', reqId);
    } else {
      await _supabase.from('notifications').delete().eq('id', reqId);
    }
    await window.updateFriendNotifications();
    if (typeof window.updateSteamFriendsWidgetOnly === 'function') {
      window.updateSteamFriendsWidgetOnly();
    }
  } catch (err) {
    console.error('Error responding to friend req:', err);
  }
};

/**
 * Подключение Realtime для уведомлений (с очисткой старого канала)
 */
async function setupNotificationsRealtime(userId) {
  if (!userId || typeof _supabase === 'undefined') return;

  if (window.notificationsChannel) {
    await _supabase.removeChannel(window.notificationsChannel);
    window.notificationsChannel = null;
  }

  window.notificationsChannel = _supabase
    .channel(`notifications-realtime-${userId}`)
    .on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: 'notifications',
      filter: `receiver_id=eq.${userId}`
    }, () => {
      window.updateFriendNotifications();
    })
    .subscribe();
}

/**
 * Гарантирует наличие кнопки закрытия внутри модалки поддержки
 */
function ensureSupportCloseButton(modal) {
  if (!modal || modal.querySelector('.support-close-btn')) return;

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'support-close-btn';
  closeBtn.setAttribute('aria-label', 'Close support modal');
  closeBtn.textContent = '× CLOSE';
  closeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    window.closeSupportModal();
  });

  modal.prepend(closeBtn);
}

/**
 * Поддержка / Тикеты
 */
window.openSupportModal = async function() {
  const profile = window.myProfile;

  if (!profile || profile.isGuest) {
    showAlert('ACCESS DENIED', 'Support tickets are available for authorized drivers only.', 'info', {
      showCancelButton: true,
      confirmButtonText: 'LOG IN',
      cancelButtonText: 'CANCEL',
      cancelButtonColor: '#333'
    }).then((result) => {
      if (result.isConfirmed) {
        typeof window.openModal === 'function' ? window.openModal() : (window.location.href = 'auth.html');
      }
    });
    return;
  }

  const overlay = document.getElementById('supportModalOverlay');
  const modal = document.getElementById('supportModal') || document.querySelector('[id*="supportModal"], [id*="support"].modal');
  if (overlay) overlay.style.display = 'block';
  if (modal) {
    ensureSupportCloseButton(modal);
    modal.style.display = 'flex';
    modal.classList.add('active');
  }

  if (typeof _supabase !== 'undefined' && window.currentActiveTicketId) {
    await _supabase
      .from('support_tickets')
      .update({ is_read: true })
      .eq('id', window.currentActiveTicketId)
      .eq('status', 'resolved');

    const badge = document.getElementById('supportAlertBadge');
    if (badge) badge.innerText = '';
  }
};

window.closeSupportModal = function() {
  const overlay = document.getElementById('supportModalOverlay');
  const modal = document.getElementById('supportModal') || document.querySelector('[id*="supportModal"], [id*="support"].modal');
  if (overlay) overlay.style.display = 'none';
  if (modal) {
    modal.style.display = 'none';
    modal.classList.remove('active', 'open');
  }
};

window.submitSupportTicket = async function() {
  const profile = window.myProfile;
  if (!profile || profile.isGuest) {
    showAlert('ERROR', 'You must be logged in to contact support.', 'error');
    return;
  }

  const descriptionEl = document.getElementById('supportDescription');
  const description = descriptionEl?.value.trim() || '';

  if (!description) {
    showAlert('WARNING', 'Please enter your message.', 'warning');
    return;
  }

  if (window.currentActiveTicketId) {
    const userDescTextEl = document.getElementById('supportUserDescriptionText');
    const currentDesc = userDescTextEl ? userDescTextEl.innerText : '';
    const updatedDescription = `${currentDesc}\n\n[YOU REPLY]:\n${description}`;

    const { error } = await _supabase
      .from('support_tickets')
      .update({
        description: updatedDescription,
        status: 'pending',
        is_read: false
      })
      .eq('id', window.currentActiveTicketId);

    if (error) {
      showAlert('ERROR', 'Failed to send reply.', 'error');
    } else {
      if (descriptionEl) descriptionEl.value = '';
      window.closeSupportModal();
      showAlert('SUCCESS', 'Your reply has been sent to support!', 'success');
      window.checkAdminReplies();
    }
  } else {
    const subjectEl = document.getElementById('supportSubject');
    const subject = subjectEl?.value.trim() || '';

    if (!subject) {
      showAlert('WARNING', 'Please enter a subject.', 'warning');
      return;
    }

    const { error } = await _supabase.from('support_tickets').insert([{
      user_id: profile.id,
      username: profile.username,
      subject: subject,
      description: `[YOU]:\n${description}`
    }]);

    if (error) {
      showAlert('ERROR', 'Failed to send ticket.', 'error');
    } else {
      if (subjectEl) subjectEl.value = '';
      if (descriptionEl) descriptionEl.value = '';
      window.closeSupportModal();
      showAlert('SUCCESS', 'Your ticket has been sent to the support!', 'success');
      window.checkAdminReplies();
    }
  }
};

window.closeAndArchieveTicket = async function() {
  if (!window.currentActiveTicketId || typeof _supabase === 'undefined') return;

  const { error } = await _supabase
    .from('support_tickets')
    .update({ status: 'closed' })
    .eq('id', window.currentActiveTicketId);

  if (error) {
    showAlert('ERROR', 'Failed to close ticket.', 'error');
  } else {
    showAlert('CLOSED', 'Ticket closed! Now you can create a new one.', 'success');
    const subEl = document.getElementById('supportSubject');
    const descEl = document.getElementById('supportDescription');
    if (subEl) subEl.value = '';
    if (descEl) descEl.value = '';
    await window.checkAdminReplies();
  }
};

window.checkAdminReplies = async function() {
  const profile = window.myProfile;
  if (!profile || profile.isGuest || typeof _supabase === 'undefined') return;

  const { data: tickets } = await _supabase
    .from('support_tickets')
    .select('id, subject, description, admin_reply, status, is_read')
    .eq('user_id', profile.id)
    .neq('status', 'closed')
    .order('created_at', { ascending: false });

  const badge = document.getElementById('supportAlertBadge');

  if (tickets && tickets.length > 0) {
    const latestTicket = tickets[0];
    window.currentActiveTicketId = latestTicket.id;

    if (badge) {
      badge.innerHTML = (latestTicket.status === 'resolved' && !latestTicket.is_read)
        ? ' <span style="color: #ff4444; font-weight: 900;">(1)</span>'
        : '';
    }

    const subEl = document.getElementById('supportUserSubject');
    const descEl = document.getElementById('supportUserDescriptionText');
    const inputSub = document.getElementById('supportSubject');
    const inputDesc = document.getElementById('supportDescription');
    const submitBtn = document.getElementById('supportSubmitBtn');

    if (subEl) subEl.innerText = latestTicket.subject || 'No Subject';
    if (descEl) descEl.innerText = latestTicket.description;
    if (inputSub) inputSub.style.display = 'none';
    if (inputDesc) inputDesc.placeholder = "Type your reply to support here...";
    if (submitBtn) submitBtn.innerText = "SEND REPLY";

    const replyText = document.getElementById('supportReplyText');
    const adminLabel = document.getElementById('adminResponseLabel');
    const closeSection = document.getElementById('closeTicketSection');

    const hasReply = !!latestTicket.admin_reply;
    if (replyText) {
      replyText.innerText = latestTicket.admin_reply || '';
      replyText.style.display = hasReply ? 'block' : 'none';
    }
    if (adminLabel) adminLabel.style.display = hasReply ? 'block' : 'none';
    if (closeSection) closeSection.style.display = hasReply ? 'block' : 'none';

    const replyContainer = document.getElementById('supportReplyContainer');
    if (replyContainer) replyContainer.style.display = 'block';
  } else {
    window.currentActiveTicketId = null;
    if (badge) badge.innerText = '';

    const inputSub = document.getElementById('supportSubject');
    const inputDesc = document.getElementById('supportDescription');
    const submitBtn = document.getElementById('supportSubmitBtn');
    const replyContainer = document.getElementById('supportReplyContainer');

    if (inputSub) inputSub.style.display = 'block';
    if (inputDesc) inputDesc.placeholder = "Describe your issue in detail here...";
    if (submitBtn) submitBtn.innerText = "SEND TICKET";
    if (replyContainer) replyContainer.style.display = 'none';
  }
};

/**
 * Ежедневный бонус
 */
window.checkDailyBonus = async function(me) {
  if (!me || me.isGuest || typeof _supabase === 'undefined') return;

  const today = new Date().toISOString().split('T')[0];

  if (me.last_active_date !== today) {
    const bonus = me.is_vip ? 20 : 10;
    const currentRating = me.rating || 1000;
    const newRating = currentRating + bonus;
    const newLevel = 1 + Math.floor((newRating - 1000) / 200);

    const { error } = await _supabase
      .from('profiles')
      .update({
        rating: newRating,
        level: newLevel,
        last_active_date: today
      })
      .eq('id', me.id);

    if (!error) {
      me.rating = newRating;
      me.level = newLevel;
      me.last_active_date = today;

      sessionStorage.setItem('myProfile', JSON.stringify(me));

      showAlert('DAILY BONUS!', `+${bonus} RATING FOR DAILY ENTRY!`, 'success', {
        timer: 3000,
        showConfirmButton: false,
        customClass: { popup: 'nfs-crt-modal' }
      });
    }
  }
};

/**
 * Окно авторизации
 */
window.openModal = async function() {
  if (typeof _supabase === 'undefined' || typeof Swal === 'undefined') return;

  const { value: formValues } = await Swal.fire({
    title: 'RACE AUTHORIZATION',
    showCloseButton: true,
    closeButtonAriaLabel: 'Close',
    background: '#0a0a0a',
    color: '#fff',
    html: `
        <input id="swal-email" class="swal2-input" placeholder="Email" type="email" style="background:#111; color:#fff;">
        <input id="swal-password" class="swal2-input" placeholder="Password" type="password" style="background:#111; color:#fff;">
      `,
    focusConfirm: false,
    preConfirm: () => ({
      email: document.getElementById('swal-email')?.value.trim(),
      password: document.getElementById('swal-password')?.value.trim()
    })
  });

  if (formValues?.email && formValues?.password) {
    const { error } = await _supabase.auth.signInWithPassword(formValues);

    if (error) {
      showAlert('ERROR', error.message, 'error');
    } else {
      sessionStorage.removeItem('myProfile');
      Swal.close();
      location.reload();
    }
  }
};

/**
 * Закрытие модалок по Esc, клику по оверлею/фону и свайпу вниз на мобильных
 */
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;

  const supportModal = document.getElementById('supportModal') || document.querySelector('[id*="supportModal"], [id*="support"].modal');
  if (supportModal && isModalVisible(supportModal)) {
    window.closeSupportModal();
    return;
  }

  const openModals = Array.from(document.querySelectorAll(GLOBAL_MODAL_SELECTOR)).filter(isModalVisible);
  const topModal = openModals[openModals.length - 1];
  if (topModal) {
    window.closeModalElement(topModal);
  }
});

document.addEventListener('click', (e) => {
  const target = e.target;
  if (!(target instanceof HTMLElement)) return;

  const supportOverlay = document.getElementById('supportModalOverlay');
  const supportModal = document.getElementById('supportModal') || document.querySelector('[id*="supportModal"], [id*="support"].modal');
  if ((supportOverlay && target === supportOverlay) || (supportModal && target === supportModal)) {
    window.closeSupportModal();
    return;
  }

  if (target.classList.contains('modal-overlay')) {
    document.querySelectorAll(GLOBAL_MODAL_SELECTOR).forEach((m) => {
      if (isModalVisible(m)) window.closeModalElement(m);
    });
    target.style.display = 'none';
  }
});

let supportTouchStartY = 0;

document.addEventListener('touchstart', (e) => {
  const modal = document.getElementById('supportModal') || document.querySelector('[id*="supportModal"], [id*="support"].modal');
  if (!modal || getComputedStyle(modal).display === 'none') return;
  if (e.target === modal || e.target.closest('.support-close-btn')) {
    supportTouchStartY = e.touches[0].clientY;
  } else {
    supportTouchStartY = 0;
  }
}, { passive: true });

document.addEventListener('touchend', (e) => {
  if (!supportTouchStartY) return;
  const deltaY = e.changedTouches[0].clientY - supportTouchStartY;
  supportTouchStartY = 0;
  if (deltaY > 90) {
    window.closeSupportModal();
  }
}, { passive: true });

/**
 * Инициализация при загрузке страницы + автокрестики для динамических модалок
 */
document.addEventListener('DOMContentLoaded', async () => {
  patchSweetAlertCloseButton();
  window.scanAllModals();

  if (document.body) {
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === 'childList') {
          mutation.addedNodes.forEach((node) => {
            if (!(node instanceof HTMLElement)) return;
            if (node.matches?.(GLOBAL_MODAL_SELECTOR)) ensureGlobalModalCloseButton(node);
            window.scanAllModals(node);
          });
        } else if (mutation.type === 'attributes' && mutation.target instanceof HTMLElement) {
          if (mutation.target.matches?.(GLOBAL_MODAL_SELECTOR)) {
            ensureGlobalModalCloseButton(mutation.target);
          }
        }
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['style', 'class']
    });
  }

  if (typeof _supabase === 'undefined') return;

  await window.loadLatestAnnouncement();

  try {
    const cachedProfileRaw = sessionStorage.getItem('myProfile');
    let hasValidCache = false;

    if (cachedProfileRaw) {
      try {
        const cachedProfile = JSON.parse(cachedProfileRaw);
        if (cachedProfile?.id) {
          window.myProfile = cachedProfile;
          window.currentUserId = cachedProfile.id;
          hasValidCache = true;

          if (typeof window.initGlobalStatus === 'function') {
            window.initGlobalStatus(_supabase, cachedProfile);
          }
        }
      } catch (e) {
        sessionStorage.removeItem('myProfile');
      }
    }

    const { data: { session } } = await _supabase.auth.getSession();

    if (!session?.user) {
      sessionStorage.removeItem('myProfile');
      window.myProfile = {
        id: null,
        username: 'Guest_' + Math.random().toString(36).substring(2, 6),
        isGuest: true,
        status: 'GUEST',
        avatar_url: GUEST_AVATAR_SVG
      };
      window.currentUserId = null;

      if (typeof window.initGlobalStatus === 'function') {
        window.initGlobalStatus(_supabase, null);
      }
      return;
    }

    const { data: profile } = await _supabase
      .from('profiles')
      .select('*')
      .eq('id', session.user.id)
      .single();

    if (profile) {
      profile.isGuest = false;
      window.myProfile = profile;
      window.currentUserId = profile.id;

      sessionStorage.setItem('myProfile', JSON.stringify(profile));

      if (!hasValidCache && typeof window.initGlobalStatus === 'function') {
        window.initGlobalStatus(_supabase, profile);
      }

      Promise.allSettled([
        window.checkDailyBonus(profile),
        window.updateGlobalMsgBadge(_supabase, profile.id),
        window.updateFriendNotifications(),
        window.checkAdminReplies()
      ]);

      await setupNotificationsRealtime(profile.id);
    }
  } catch (err) {
    console.error('Auto-init error:', err);
  }
});
