import { api } from '../api.js';
import { initAdmin } from './layout.js';
import { esc, badge, formatMoney, formatNumber, formatDate, toast } from '../utils.js';

const filtros = document.getElementById('filtros');
const tabla = document.getElementById('tabla');

async function cargar() {
  const params = new URLSearchParams({ desde: filtros.desde.value, hasta: filtros.hasta.value });
  try {
    const informe = await api.get(`/reportes/ventas?${params}`);

    document.getElementById('cantidad').textContent = formatNumber(informe.cantidad);
    document.getElementById('total').textContent = formatMoney(informe.total);

    tabla.innerHTML = informe.pedidos.map((p) => `
      <tr>
        <td>#${p.id_pedido}</td>
        <td class="nowrap">${formatDate(p.fecha_pedido)}</td>
        <td class="nowrap">${esc(p.cliente)}</td>
        <td class="small muted">${esc(p.productos)}</td>
        <td>${badge(p.estado)}</td>
        <td class="num">${formatMoney(p.total)}</td>
      </tr>`).join('') || '<tr><td colspan="6" class="table-empty">No hay ventas en esas fechas.</td></tr>';
  } catch (error) {
    toast(error.message, 'error');
  }
}

filtros.addEventListener('submit', (e) => {
  e.preventDefault();
  cargar();
});

// "Limpiar" borra las fechas y vuelve a mostrar todo
filtros.addEventListener('reset', () => setTimeout(cargar));

if (initAdmin('reportes')) cargar();
