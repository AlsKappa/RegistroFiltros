const registros = [];

let codigoPendiente = "";
let scannerActivo = false;
let html5QrCode = null;

document.addEventListener("DOMContentLoaded", () => {

    document.getElementById("fechaEntrega").value =
        new Date().toISOString().split("T")[0];

    cargarDatos();

});

function mostrarMensaje(texto, tipo) {

    const mensaje =
        document.getElementById("mensaje");

    mensaje.className = tipo;
    mensaje.textContent = texto;
    mensaje.style.display = "block";

    setTimeout(() => {

        mensaje.style.display = "none";

    }, 3000);

}

function guardarDatos() {

    localStorage.setItem(
        "ecofiltros_actual",
        JSON.stringify(registros)
    );

}

function cargarDatos() {

    const datos =
        localStorage.getItem(
            "ecofiltros_actual"
        );

    if (!datos) return;

    registros.push(
        ...JSON.parse(datos)
    );

    recargarTabla();
}

function actualizarContador() {

    document.getElementById(
        "totalRegistros"
    ).textContent =
    `Total: ${registros.length}`;

}

function mostrarRegistro(registro, index) {

    const fila = `
    <tr>
        <td>${index}</td>
        <td>${registro.codigo}</td>
        <td>${registro.token}</td>
        <td>${registro.observacion}</td>
        <td>${registro.fecha}</td>
        <td>
            <button
                class="delete-btn"
                onclick="eliminarRegistro('${registro.codigo}')">
                Eliminar
            </button>
        </td>
    </tr>
    `;

    document
        .getElementById("tablaRegistros")
        .insertAdjacentHTML(
            "beforeend",
            fila
        );

}

function recargarTabla() {

    const tabla =
        document.getElementById(
            "tablaRegistros"
        );

    tabla.innerHTML = "";

    registros.forEach(
        (registro, index) => {

            mostrarRegistro(
                registro,
                index + 1
            );

        }
    );

    actualizarContador();

}

function eliminarRegistro(codigo) {

    const indice =
        registros.findIndex(
            r => r.codigo === codigo
        );

    if (indice === -1) return;

    registros.splice(indice, 1);

    guardarDatos();

    recargarTabla();

}

function usarCodigoManual() {

    const codigo =
        document
        .getElementById(
            "codigoManual"
        )
        .value
        .trim();

    if (!codigo) {

        mostrarMensaje(
            "Ingrese un código.",
            "error"
        );

        return;
    }

    codigoPendiente = codigo;

    document
        .getElementById(
            "codigoActual"
        )
        .textContent =
        codigo;

    document
        .getElementById(
            "codigoManual"
        )
        .value = "";

    mostrarMensaje(
        "Código ingresado manualmente.",
        "success"
    );

}

async function iniciarScanner() {

    if (scannerActivo) return;

    try {

        html5QrCode =
            new Html5Qrcode(
                "reader"
            );

        scannerActivo = true;

        await html5QrCode.start(
            {
                facingMode: "environment"
            },
            {
                fps: 10,
                qrbox: 250
            },
            async(decodedText) => {

                await html5QrCode.stop();

                scannerActivo = false;

                codigoPendiente =
                    decodedText;

                document
                    .getElementById(
                        "codigoActual"
                    )
                    .textContent =
                    decodedText;

                mostrarMensaje(
                    "Código leído correctamente",
                    "success"
                );

            }
        );

    }
    catch(error){

        console.error(error);

        scannerActivo = false;

        mostrarMensaje(
            "No fue posible abrir la cámara",
            "error"
        );

    }

}

/* =======================
   BOTONES
======================= */

document
.getElementById("btnEscanear")
.addEventListener(
    "click",
    iniciarScanner
);

document
.getElementById("btnUsarCodigoManual")
.addEventListener(
    "click",
    usarCodigoManual
);

document
.getElementById("codigoManual")
.addEventListener(
    "keypress",
    (e)=>{

        if(e.key === "Enter"){

            usarCodigoManual();

        }

    }
);

document
.getElementById("guardarFiltro")
.addEventListener(
"click",
()=>{

    if(!codigoPendiente){

        mostrarMensaje(
            "Primero escanee un filtro",
            "error"
        );

        return;
    }

    const duplicado =
        registros.some(
            r =>
            r.codigo ===
            codigoPendiente
        );

    if(duplicado){

        mostrarMensaje(
            "Código ya registrado",
            "error"
        );

        return;
    }

    const registro = {

        codigo:
            codigoPendiente,

        token:
            document
            .getElementById("token")
            .value
            .trim(),

        observacion:
            document
            .getElementById("observacion")
            .value
            .trim(),

        fecha:
            new Date()
            .toLocaleString()

    };

    registros.push(
        registro
    );

    guardarDatos();

    recargarTabla();

    document
    .getElementById(
        "token"
    )
    .value = "";

    document
    .getElementById(
        "observacion"
    )
    .value = "";

    codigoPendiente = "";

    document
    .getElementById(
        "codigoActual"
    )
    .textContent =
    "Sin lectura";

    mostrarMensaje(
        "Filtro guardado correctamente",
        "success"
    );

});
/* =======================
   NUEVA ENTREGA
======================= */

document
.getElementById("btnNuevaEntrega")
.addEventListener(
"click",
()=>{

    if(
        !confirm(
            "¿Desea limpiar la entrega actual?"
        )
    ){
        return;
    }

    registros.length = 0;

    localStorage.removeItem(
        "ecofiltros_actual"
    );

    recargarTabla();

    mostrarMensaje(
        "Entrega reiniciada",
        "success"
    );

});

/* =======================
   GENERAR PDF
======================= */

document
.getElementById("btnGenerarPDF")
.addEventListener(
"click",
()=>{

    try{

        if(registros.length === 0){

            alert(
                "No existen registros para exportar."
            );

            return;
        }

        const { jsPDF } =
            window.jspdf;

        const doc =
            new jsPDF();

        const cliente =
            document
            .getElementById(
                "cliente"
            )
            .value || "";

        const direccion =
            document
            .getElementById(
                "direccion"
            )
            .value || "";

        const destino =
            document
            .getElementById(
                "destino"
            )
            .value;

        const numeroEntrega =
            document
            .getElementById(
                "numeroEntrega"
            )
            .value || "";

        const fecha =
            document
            .getElementById(
                "fechaEntrega"
            )
            .value;

        doc.setFontSize(18);

        doc.text(
            "HOJA DE ENTREGA",
            72,
            15
        );

        doc.setFontSize(12);

        doc.text(
            "CONTROL DE ECOFILTROS",
            63,
            23
        );

        doc.setFontSize(10);

        doc.text(
            `Destino: ${destino}`,
            15,
            40
        );

        doc.text(
            `Nombre del cliente o sucursal: ${cliente}`,
            15,
            48
        );

        doc.text(
            `Dirección: ${direccion}`,
            15,
            56
        );

        doc.text(
            `No. de entrega: ${numeroEntrega}`,
            15,
            64
        );

        doc.text(
            `Fecha: ${fecha}`,
            150,
            64
        );

        doc.autoTable({

            startY: 75,

            head:[[
                "No.",
                "Token",
                "Estado / observación",
                "Código de barras",
                "Modelo / línea"
            ]],

            body:

            registros.map(
                (r,i)=>[
                    i + 1,
                    r.token,
                    r.observacion,
                    r.codigo,
                    "Colors"
                ]
            ),

            styles:{
                fontSize:9
            },

            headStyles:{
                fillColor:[30,64,175]
            }

        });

        const finalY =
            doc.lastAutoTable.finalY;

        doc.setFontSize(11);

        doc.text(
            "ENTREGA",
            20,
            finalY + 25
        );

        doc.text(
            "RECIBE",
            130,
            finalY + 25
        );

        doc.text(
            "Nombre:",
            20,
            finalY + 40
        );

        doc.line(
            45,
            finalY + 40,
            100,
            finalY + 40
        );

        doc.text(
            "Distribuidora SHADDAI",
            48,
            finalY + 38
        );

        doc.text(
            "Firma:",
            20,
            finalY + 55
        );

        doc.line(
            35,
            finalY + 55,
            100,
            finalY + 55
        );

        doc.text(
            "Nombre:",
            130,
            finalY + 40
        );

        doc.line(
            155,
            finalY + 40,
            195,
            finalY + 40
        );

        doc.text(
            "Firma:",
            130,
            finalY + 55
        );

        doc.line(
            145,
            finalY + 55,
            195,
            finalY + 55
        );

        doc.save(
            `Entrega_${numeroEntrega || fecha}.pdf`
        );

    }
    catch(error){

        console.error(error);

        alert(
            "Error al generar PDF."
        );

    }

});