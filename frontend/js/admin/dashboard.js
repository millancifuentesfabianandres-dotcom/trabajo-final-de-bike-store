import { api } from '../api.js';
import { initAdmin } from './layout.js';
import { esc, badge, formatMoney, formatNumber, toast } from '../utils.js';

async function cargar() {
  try {
    const { totales, ultimosPedidos, pocoStock } = await api.get('/dashboard');

    document.getElementById('kpiVentas').textContent = formatMoney(totales.ventas);
    document.getElementById('kpiPedidos').textContent = formatNumber(totales.pedidos);
    document.getElementById('kpiClientes').textContent = formatNumber(totales.clientes);
    document.getElementById('kpiProductos').textContent = formatNumber(totales.productos);

    document.getElementById('tablaPedidos').innerHTML = ultimosPedidos.map((p) => `
      <tr>
        <td>#${p.id_pedido}</td>
        <td>${esc(p.cliente)}</td>
        <td>${badge(p.estado)}</td>
        <td class="num">${formatMoney(p.total)}</td>
      </tr>`).join('') || '<tr><td colspan="4" class="table-empty">Aún no hay pedidos</td></tr>';

    document.getElementById('tablaStock').innerHTML = pocoStock.map((p) => `
      <tr>
        <td>${esc(p.nombre)}</td>
        <td class="num">${p.stock === 0 ? badge('Agotado', 'critical') : p.stock}</td>
      </tr>`).join('') || '<tr><td colspan="2" class="table-empty">Todo el inventario está bien</td></tr>';
  } catch (error) {
    toast(error.message, 'error');
  }
}

if (initAdmin('tablero')) cargar();
