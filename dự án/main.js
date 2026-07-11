function getCart() {
return JSON.parse(localStorage.getItem('cart') || '[]');
}

function saveCart(cart) {
localStorage.setItem('cart', JSON.stringify(cart));
updateCartCount();
}

function updateCartCount() {
const cart = getCart();
const total = cart.reduce((sum, item) => sum + item.quantity, 0);
document.querySelectorAll('#cart-count').forEach(el => el.textContent = total);
}

function addToCart(id, name, price) {
const cart = getCart();
const existing = cart.find(item => item.id === id);
if (existing) {
existing.quantity += 1;
} else {
cart.push({ id, name, price, quantity: 1 });
}
saveCart(cart);
alert(name + ' đã được thêm vào giỏ hàng.');
}

function changeQty(id, delta) {
const cart = getCart();
const item = cart.find(i => i.id === id);
if (!item) return;
item.quantity += delta;
if (item.quantity <= 0) {
removeFromCart(id);
return;
}
saveCart(cart);
renderCartPage();
}

function removeFromCart(id) {
const cart = getCart().filter(item => item.id !== id);
saveCart(cart);
renderCartPage();
}

function formatCurrency(value) {
return value.toLocaleString('vi-VN') + ' đ';
}

function renderCartPage() {
const cartBody = document.getElementById('cart-body');
if (!cartBody) return;
const cart = getCart();
const emptyMessage = document.getElementById('cart-empty-message');
cartBody.innerHTML = '';

if (cart.length === 0) {
emptyMessage.style.display = 'block';
} else {
emptyMessage.style.display = 'none';
}

let total = 0;
cart.forEach(item => {
const lineTotal = item.price * item.quantity;
total += lineTotal;
const row = document.createElement('tr');
row.innerHTML =
'<td>' + item.name + '</td>' +
'<td>' + formatCurrency(item.price) + '</td>' +
'<td><div class="qty-control">' +
'<button onclick="changeQty(\'' + item.id + '\', -1)">-</button>' +
'<span>' + item.quantity + '</span>' +
'<button onclick="changeQty(\'' + item.id + '\', 1)">+</button>' +
'</div></td>' +
'<td>' + formatCurrency(lineTotal) + '</td>' +
'<td><button class="btn-remove" onclick="removeFromCart(\'' + item.id + '\')"><i class="fa-solid fa-trash"></i></button></td>';
cartBody.appendChild(row);
});

document.getElementById('cart-total').textContent = formatCurrency(total);
}

function confirmOrder() {
const cart = getCart();
if (cart.length === 0) {
alert('Giỏ hàng của bạn đang trống.');
return;
}

const name = document.getElementById('delivery-name').value.trim();
const phone = document.getElementById('delivery-phone').value.trim();
const address = document.getElementById('delivery-address').value.trim();

if (!name || !phone || !address) {
alert('Vui lòng điền đầy đủ thông tin giao hàng.');
return;
}

const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
const orders = JSON.parse(localStorage.getItem('orders') || '[]');
const newOrder = {
id: 'DH' + Date.now(),
name,
phone,
address,
items: cart,
total,
status: 'cho-duyet',
createdAt: new Date().toISOString()
};
orders.push(newOrder);
localStorage.setItem('orders', JSON.stringify(orders));

localStorage.setItem('cart', '[]');
alert('Đặt đơn thành công! Cảm ơn ' + name + '.');
window.location.href = 'index.html';
}

function submitBooking(event) {
event.preventDefault();
const fullname = document.getElementById('fullname').value.trim();
const phone = document.getElementById('phone').value.trim();
const date = document.getElementById('book-date').value;
const time = document.getElementById('book-time').value;
const guests = document.getElementById('guests').value;
const note = document.getElementById('note').value.trim();

const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
bookings.push({
id: 'DB' + Date.now(),
fullname,
phone,
date,
time,
guests,
note,
status: 'cho-duyet'
});
localStorage.setItem('bookings', JSON.stringify(bookings));

alert('Đặt bàn thành công! Chúng tôi sẽ liên hệ xác nhận trong ít phút.');
document.getElementById('bookingForm').reset();
}

function switchAdminTab(event, tabId) {
event.preventDefault();
document.querySelectorAll('.admin-tab-content').forEach(el => el.style.display = 'none');
document.querySelectorAll('.admin-tab').forEach(el => el.classList.remove('active'));
document.getElementById(tabId).style.display = 'block';
event.currentTarget.classList.add('active');

if (tabId === 'tab-orders') renderAdminOrders();
if (tabId === 'tab-bookings') renderAdminBookings();
if (tabId === 'tab-products') renderAdminProducts();
}

function renderAdminProducts() {
const body = document.getElementById('products-body');
if (!body) return;
const products = [
{ id: 'capheseuada', name: 'Cà Phê Sữa Đá Truyền Thống', price: 29000 },
{ id: 'bacxiu', name: 'Bạc Xỉu Sài Gòn', price: 32000 },
{ id: 'tradaocamsa', name: 'Trà Đào Cam Sả', price: 45000 },
{ id: 'caphedenda', name: 'Cà Phê Đen Đá', price: 25000 },
{ id: 'trasenvang', name: 'Trà Sen Vàng', price: 40000 },
{ id: 'cacaodaxay', name: 'Cacao Đá Xay', price: 42000 }
];
body.innerHTML = '';
products.forEach(p => {
const row = document.createElement('tr');
row.innerHTML =
'<td>' + p.name + '</td>' +
'<td>' + formatCurrency(p.price) + '</td>' +
'<td><button class="status-badge status-cho-duyet" onclick="editProductPrice(\'' + p.name + '\')">Sửa Giá</button></td>';
body.appendChild(row);
});
}

function editProductPrice(name) {
const newPrice = prompt('Nhập giá mới cho ' + name + ':');
if (newPrice) {
alert('Đã cập nhật giá ' + name + ' thành ' + Number(newPrice).toLocaleString('vi-VN') + ' đ (giả lập, chưa lưu server).');
}
}

function renderAdminOrders() {
const body = document.getElementById('orders-body');
if (!body) return;
const orders = JSON.parse(localStorage.getItem('orders') || '[]');
const emptyMessage = document.getElementById('orders-empty-message');
body.innerHTML = '';

if (orders.length === 0) {
emptyMessage.style.display = 'block';
return;
}
emptyMessage.style.display = 'none';

orders.forEach((order, index) => {
const row = document.createElement('tr');
const statusClass = order.status === 'hoan-thanh' ? 'status-hoan-thanh' : 'status-cho-duyet';
const statusText = order.status === 'hoan-thanh' ? 'Đã hoàn thành' : 'Chờ duyệt';
row.innerHTML =
'<td>' + order.id + '</td>' +
'<td>' + order.name + '</td>' +
'<td>' + order.phone + '</td>' +
'<td>' + formatCurrency(order.total) + '</td>' +
'<td><button class="status-badge ' + statusClass + '" onclick="toggleOrderStatus(' + index + ')">' + statusText + '</button></td>';
body.appendChild(row);
});
}

function toggleOrderStatus(index) {
const orders = JSON.parse(localStorage.getItem('orders') || '[]');
if (!orders[index]) return;
orders[index].status = orders[index].status === 'hoan-thanh' ? 'cho-duyet' : 'hoan-thanh';
localStorage.setItem('orders', JSON.stringify(orders));
renderAdminOrders();
}

function renderAdminBookings() {
const body = document.getElementById('bookings-body');
if (!body) return;
const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
const emptyMessage = document.getElementById('bookings-empty-message');
body.innerHTML = '';

if (bookings.length === 0) {
emptyMessage.style.display = 'block';
return;
}
emptyMessage.style.display = 'none';

bookings.forEach((booking, index) => {
const row = document.createElement('tr');
const statusClass = booking.status === 'hoan-thanh' ? 'status-hoan-thanh' : 'status-cho-duyet';
const statusText = booking.status === 'hoan-thanh' ? 'Đã xác nhận' : 'Chờ duyệt';
row.innerHTML =
'<td>' + booking.fullname + '</td>' +
'<td>' + booking.phone + '</td>' +
'<td>' + booking.date + ' ' + booking.time + '</td>' +
'<td>' + booking.guests + '</td>' +
'<td><button class="status-badge ' + statusClass + '" onclick="toggleBookingStatus(' + index + ')">' + statusText + '</button></td>';
body.appendChild(row);
});
}

function toggleBookingStatus(index) {
const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
if (!bookings[index]) return;
bookings[index].status = bookings[index].status === 'hoan-thanh' ? 'cho-duyet' : 'hoan-thanh';
localStorage.setItem('bookings', JSON.stringify(bookings));
renderAdminBookings();
}

document.addEventListener('DOMContentLoaded', () => {
updateCartCount();
renderCartPage();
if (document.getElementById('products-body')) renderAdminProducts();
});
