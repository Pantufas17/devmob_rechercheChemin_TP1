import './style.css';

const canvas = document.querySelector('#canvas');
const ctx = canvas.getContext('2d');

ctx.canvas.width = ctx.canvas.clientWidth;
ctx.canvas.height = ctx.canvas.clientHeight;

ctx.fillStyle = '#20242b';
ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);