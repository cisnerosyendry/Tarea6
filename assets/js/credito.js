document.addEventListener("DOMContentLoaded", function () {
  const email = document.getElementById("email");
  const nombre = document.getElementById("nombre");
  const nacimiento = document.getElementById("nacimiento");
  const salario = document.getElementById("salario");
  const tasa = document.getElementById("tasa");
  const plazo = document.getElementById("plazo");
  const valorPlazo = document.getElementById("valorPlazo");
  const valorVivienda = document.getElementById("valorVivienda");
  const montoSolicitado = document.getElementById("montoSolicitado");
  const pagoMensual = document.getElementById("pagoMensual");
  const salarioMinimo = document.getElementById("salarioMinimo");
  const estadoSalario = document.getElementById("estadoSalario");
  const estadoEdad = document.getElementById("estadoEdad");
  const porcentajeFinanciar = document.getElementById("porcentajeFinanciar");
  const tablaProyeccion = document.getElementById("tablaProyeccion");

  plazo.addEventListener("input", () => {
    valorPlazo.textContent = plazo.value;
  });
 if (localStorage.getItem("datosCredito")) {
    const datos = JSON.parse(localStorage.getItem("datosCredito"));
    email.value = datos.email;
    nombre.value = datos.nombre;
    nacimiento.value = datos.nacimiento;
    salario.value = datos.salario;
    tasa.value = datos.tasa;
    plazo.value = datos.plazo;
    valorPlazo.textContent = datos.plazo;
    valorVivienda.value = datos.valorVivienda;
    montoSolicitado.value = datos.montoSolicitado;
  }

   document.getElementById("btnCalcular").addEventListener("click", () => {
    const ms = parseFloat(montoSolicitado.value);
    const tm = parseFloat(tasa.value) / 100 / 12;
    const p = parseInt(plazo.value) * 12;
    const salarioCliente = parseFloat(salario.value);
    const edad = calcularEdad(nacimiento.value);
    const valorCasa = parseFloat(valorVivienda.value);

    if (ms > valorCasa * 0.8) {
      alert("El monto solicitado no puede superar el 80% del valor de la vivienda.");
      return;
    }

    const pm = calcularCuotaMensual(ms, tm, p);
    const salarioReq = pm / 0.40;
    const porcentaje = (ms / valorCasa) * 100;

    pagoMensual.value = pm.toFixed(2);
    salarioMinimo.value = salarioReq.toFixed(2);
    estadoSalario.textContent = salarioCliente >= salarioReq
      ? "Monto de salario suficiente para el crédito"
      : "Monto de salario insuficiente";
    estadoEdad.textContent = edad >= 22 && edad < 55
      ? "Cliente con edad suficiente para crédito"
      : "Cliente no califica para crédito por edad";
    porcentajeFinanciar.textContent = `Porcentaje a financiar: ${porcentaje.toFixed(2)}%`;

    localStorage.setItem("datosCredito", JSON.stringify({
      email: email.value,
      nombre: nombre.value,
      nacimiento: nacimiento.value,
      salario: salario.value,
      tasa: tasa.value,
      plazo: plazo.value,
      valorVivienda: valorCasa,
      montoSolicitado: ms

      
    }));

document.getElementById("resumenCredito").classList.remove("d-none");
document.getElementById("r_email").textContent = email.value;
document.getElementById("r_nombre").textContent = nombre.value;
document.getElementById("r_nacimiento").textContent = nacimiento.value;
document.getElementById("r_salario").textContent = formatNumber(salarioCliente);
document.getElementById("r_valorVivienda").textContent = formatNumber(valorCasa);
document.getElementById("r_montoSolicitado").textContent = formatNumber(ms);
document.getElementById("r_plazo").textContent = plazo.value;
document.getElementById("r_tasa").textContent = `${parseFloat(tasa.value).toFixed(2)}%`;
document.getElementById("r_cuota").textContent = formatNumber(pm);
document.getElementById("r_ingresoRequerido").textContent = formatNumber(salarioReq);
document.getElementById("r_financiar").textContent = `${(ms / valorCasa * 100).toFixed(0)}%`;
document.getElementById("r_estadoSalario").textContent = estadoSalario.textContent;
document.getElementById("r_estadoEdad").textContent = estadoEdad.textContent;

  });

  document.getElementById("btnProyeccion").addEventListener("click", () => {
    const ms = parseFloat(montoSolicitado.value);
    const tm = parseFloat(tasa.value) / 100 / 12;
    const p = parseInt(plazo.value) * 12;
    const cuota = calcularCuotaMensual(ms, tm, p);

   let html = `
  <div class="table-responsive mt-4">
    <table class="table table-bordered table-striped">
      <thead style="background: #2c3e50; color: white;">
        <tr><th colspan="5" class="text-center">Crédito Happy Eart<br>Proyección de Crédito</th></tr>
        <tr>
          <th>Mes</th>
          <th>Pago Mensual</th>
          <th>Intereses</th>
          <th>Amortización</th>
          <th>Saldo</th>
        </tr>
      </thead>
      <tbody>
`;


    let saldo = ms;

    for (let i = 1; i <= p; i++) {
      let interesMes = saldo * tm;
      let amortiza = cuota - interesMes;
      saldo -= amortiza;
      html += `<tr>
        <td>${i}</td>
        <td>${cuota.toFixed(2)}</td>
        <td>${interesMes.toFixed(2)}</td>
        <td>${amortiza.toFixed(2)}</td>
        <td>${saldo.toFixed(2)}</td>
      </tr>`;
    }

    html += "</tbody></table>";
    tablaProyeccion.innerHTML = html;
  });

  function calcularEdad(fecha) {
    const nacimiento = new Date(fecha);
    const hoy = new Date();
    let edad = hoy.getFullYear() - nacimiento.getFullYear();
    const m = hoy.getMonth() - nacimiento.getMonth();
    if (m < 0 || (m === 0 && hoy.getDate() < nacimiento.getDate())) edad--;
    return edad;
  }

  function calcularCuotaMensual(monto, tasaMensual, plazoMeses) {
    return monto * tasaMensual / (1 - Math.pow(1 + tasaMensual, -plazoMeses));
  }

  function formatNumber(num) {
    return new Intl.NumberFormat('es-CR', {
      style: 'currency',
      currency: 'CRC',
      minimumFractionDigits: 2
    }).format(num);
  }

  function interes(tasaMensual, mes, pagoMensual, montoSolicitado) {
    let saldo = montoSolicitado;
    let interesDelMes = 0;
    for (let i = 1; i <= mes; i++) {
      interesDelMes = saldo * tasaMensual;
      let amortiza = pagoMensual - interesDelMes;
      saldo -= amortiza;
    }
    return interesDelMes;
  }
});
