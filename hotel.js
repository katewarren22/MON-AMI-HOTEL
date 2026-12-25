const byId = id => document.getElementById(id);
const rooms = [
  ['Self-contained Room', 50000, 'Bathroom inside the room'],
  ['Single Room', 30000, 'Bathroom outside the room']
];
const money = n => 'UGX ' + n.toLocaleString('en-US');
const menu = byId('menu');
function toggle(open) {
  byId('links').classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
}
menu.onclick = () => toggle(menu.getAttribute('aria-expanded') !== 'true');
document.querySelector('header').addEventListener('click', e => {
  if (e.target.closest('a')) toggle(false);
});
function shade() {
  document.querySelector('header').classList.toggle('solid', scrollY > 40);
}
addEventListener('scroll', shade);
shade();

const scenes = document.querySelectorAll('.scene');
let slide = 0;
function move(step) {
  scenes[slide].classList.remove('current');
  slide = (slide + step + scenes.length) % scenes.length;
  scenes[slide].classList.add('current');
  byId('count').textContent = '0' + (slide + 1) + ' / 03';
}
byId('prev').onclick = () => move(-1);
byId('next').onclick = () => move(1);

document.querySelectorAll('.close').forEach(btn => btn.onclick = () => btn.closest('dialog').close());
function view(src, alt) {
  byId('large').src = src;
  byId('large').alt = alt;
  byId('viewer').showModal();
}
for (const [id, alt] of [[4,'Hotel exterior at night'],[2,'Bar lounge'],[6,'Pool table'],[3,'Guest bedroom']]) {
  const button = document.createElement('button');
  button.innerHTML = '<img loading="lazy" src="'+id+'.png" alt="'+alt+'">';
  button.onclick = () => view(id+'.png', alt);
  byId('photos').append(button);
}

const arrival = byId('arrival'), departure = byId('departure');
const start = byId('start'), end = byId('end');
const guests = byId('guests'), party = byId('party');
party.innerHTML = guests.innerHTML;
const day = 86400000;
const now = new Date();
const iso = ms => new Date(ms).toISOString().slice(0,10);
const today = iso(now.getTime() - now.getTimezoneOffset()*60000);
function sync(a,b) {
  a.min = today;
  b.min = iso((a.valueAsNumber || Date.parse(today)) + day);
  if (a.value && b.value < b.min) b.value = b.min;
}
function nights(a,b) {
  return (b.valueAsNumber - a.valueAsNumber) / day;
}
let selected;
function updateTotal() {
  sync(start,end);
  const n = nights(start,end);
  byId('request').querySelector('.demo').hidden = !selected[1];
  byId('total').textContent = !selected[1] ? 'Ask reception for the nightly rate' : n > 0 ? n + (n===1?' night · ':' nights · ') + money(n*selected[1]) : money(selected[1])+' per night';
}
function choose(room) {
  selected = room;
  byId('roomName').textContent = room[0];
  byId('features').textContent = room[2];
  start.value = arrival.value;
  end.value = departure.value;
  party.value = guests.value;
  updateTotal();
  byId('reserve').showModal();
}
function prices() {
  sync(arrival,departure);
  const n = nights(arrival,departure);
  byId('dates').textContent = n > 0 ? 'Your stay · ' + n + (n===1?' night':' nights') + ' · Confirm availability with reception' : 'Rates per room, per night in Ugandan shillings.';
  document.querySelectorAll('.rate').forEach((el,i) => {
    el.textContent = !rooms[i][1] ? "Ask for rate" : money(rooms[i][1]*(n>0?n:1)) + (n>0?' total':' / night');
  });
}
rooms.forEach(room => {
  const [name,,details] = room;
  const inside = room === rooms[0];
  const card = document.createElement('article');
  card.innerHTML = `<svg class="layout" viewBox="0 0 320 124" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
    <rect x="36" y="12" width="${inside ? 248 : 132}" height="100" rx="5"/>
    <path d="M57 83V45m0 28h88v10m0-10V57H90v16M57 62h33M57 78h88"/>
    <rect x="62" y="49" width="23" height="10" rx="4"/>
    <path stroke="#ae8044" d="M207 81V48a13 13 0 0 1 26 0m-13 10a13 10 0 0 1 26 0zm4 7-2 5m11-5v5m9-5 2 5m-22 7-2 5m13-5v5m11-5 2 5"/>
    </svg>
    <div class="room-copy"><h3>${name}</h3><p>${details}</p><div class="bar"><strong class="rate"></strong><button class="pick action dark" aria-label="Select ${name}">Select room ↗</button></div></div>`;
  card.querySelector('.pick').onclick = () => choose(room);
  byId('cards').append(card);
});
prices();
byId('booking').oninput = prices;
byId('booking').onsubmit = e => {
  e.preventDefault();
  prices();
  byId('rooms').scrollIntoView();
};
start.oninput = end.oninput = updateTotal;
byId('request').onsubmit = e => {
  e.preventDefault();
  const [room,price] = selected;
  const n = nights(start,end);
  const data = {name:byId('guest').value.trim(),phone:byId('phone').value,room,price,
    checkin:start.value,checkout:end.value,guests:party.value,nights:n,total:n*price};
  if (price && e.submitter?.value === 'demo') {
    localStorage.setItem('pendingBooking',JSON.stringify(data));
    location.href = 'payment.html';
    return;
  }
  const message = `Hello Mon Ami Hotel, is the ${room} available from ${data.checkin} to ${data.checkout} for ${data.guests}? ${selected[2]}. ${price ? "Estimated total " + money(data.total) + "." : "Please confirm the rate for my stay."} Thank you, ${data.name} (${data.phone}).`;
  window.open('https://wa.me/256702040084?text='+encodeURIComponent(message),'_blank','noopener');
};
