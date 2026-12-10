/* ==========================
   VARIABLES GLOBALES
========================== */

const registros = [];

let codigoPendiente = "";

let html5QrCode = null;

let scannerActivo = false;

/* ==========================
   INICIALIZACION
========================== */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        const hoy = new Date();

        document.getElementById("fechaEntrega").value =
            `${hoy.getFullYear()}-` +
            `${String(hoy.getMonth() + 1).padStart(2, "0")}-` +
            `${String(hoy.getDate()).padStart(2, "0")}`;

        cargarEntrega();

    }
);

/* ==========================
   MENSAJES
========================== */

function mostrarMensaje(
    texto,
    tipo
){

    const mensaje =
        document.getElementById(
            "mensaje"
        );

    mensaje.className = tipo;

    mensaje.textContent =
        texto;

    mensaje.style.display =
        "block";

    setTimeout(() => {

        mensaje.style.display =
            "none";

    }, 3000);

}

/* ==========================
   LOCAL STORAGE
========================== */

function guardarEntrega(){

    localStorage.setItem(
        "ecofiltros_v2",
        JSON.stringify(
            registros
        )
    );

}

function cargarEntrega(){

    const datos =
        localStorage.getItem(
            "ecofiltros_v2"
        );

    if(!datos){
        return;
    }

    const recuperados =
        JSON.parse(datos);

    recuperados.forEach(
        r => registros.push(r)
    );

    recargarTabla();

}

/* ==========================
   TABLA
========================== */

function actualizarContador(){

    document.getElementById(
        "totalRegistros"
    ).textContent =
    `Total: ${registros.length}`;

}

function mostrarRegistro(
    registro,
    index
){

    const fila = `
        <tr>

            <td>${index}</td>

            <td>${registro.codigo}</td>

            <td>${registro.modelo || ""}</td>

            <td>${registro.token}</td>

            <td>${registro.observacion}</td>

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
    .getElementById(
        "tablaRegistros"
    )
    .insertAdjacentHTML(
        "beforeend",
        fila
    );

}

function recargarTabla(){

    const tabla =
        document.getElementById(
            "tablaRegistros"
        );

    tabla.innerHTML = "";

    registros.forEach(
        (
            registro,
            index
        ) => {

            mostrarRegistro(
                registro,
                index + 1
            );

        }
    );

    actualizarContador();

}

function eliminarRegistro(
    codigo
){

    const indice =
        registros.findIndex(
            r =>
            r.codigo === codigo
        );

    if(
        indice === -1
    ){

        return;

    }

    registros.splice(
        indice,
        1
    );

    guardarEntrega();

    recargarTabla();

}

/* ==========================
   INGRESO MANUAL
========================== */

function usarCodigoManual(){

    const codigo =
    document
    .getElementById(
        "codigoManual"
    )
    .value
    .trim();

    if(!codigo){

        mostrarMensaje(
            "Ingrese un código.",
            "error"
        );

        return;
    }

    codigoPendiente =
        codigo;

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
        "Código ingresado.",
        "success"
    );

}

/* ==========================
   ESCANER
========================== */

async function iniciarScanner(){

    if(scannerActivo){

        return;

    }

    try{

        html5QrCode =
            new Html5Qrcode(
                "reader"
            );

        scannerActivo = true;

        await html5QrCode.start(

            {
                facingMode:
                "environment"
            },

            {
                fps:10,
                qrbox:250
            },

            async(decodedText)=>{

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
                    "Código escaneado.",
                    "success"
                );

            }

        );

    }
    catch(error){

        console.error(
            error
        );

        scannerActivo = false;

        mostrarMensaje(
            "No fue posible abrir la cámara.",
            "error"
        );

    }

}

/* ==========================
   GUARDAR FILTRO
========================== */

function guardarFiltro(){

    if(
        !codigoPendiente
    ){

        mostrarMensaje(
            "Debe escanear o ingresar un código.",
            "error"
        );

        return;
    }

    const modeloElegido =
        document
        .getElementById("modelo")
        .value
        .trim();

    if(!modeloElegido){

        mostrarMensaje(
            "Seleccione el modelo / línea.",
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
            "Código ya registrado.",
            "error"
        );

        return;
    }

    const registro = {

        codigo:
            codigoPendiente,


        modelo:
            modeloElegido,

        token:
        document
        .getElementById(
            "token"
        )
        .value
        .trim(),

        estado: "",

        observacion:
        document
        .getElementById(
            "observacion"
        )
        .value
        .trim()

    };

    registros.push(
        registro
    );

    guardarEntrega();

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

    codigoPendiente =
        "";

    document
    .getElementById(
        "codigoActual"
    )
    .textContent =
    "Sin lectura";

    mostrarMensaje(
        "Filtro guardado.",
        "success"
    );

}

/* ==========================
   NUEVA ENTREGA
========================== */

function nuevaEntrega(){

    if(
        !confirm(
            "¿Desea limpiar todos los registros?"
        )
    ){

        return;

    }

    registros.length = 0;

    localStorage.removeItem(
        "ecofiltros_v2"
    );

    recargarTabla();

    mostrarMensaje(
        "Entrega reiniciada.",
        "success"
    );

}

/* ==========================
   GENERAR PDF
========================== */

function formatearFecha(iso){

    if(!iso){
        return "";
    }

    const [a, m, d] = iso.split("-");

    return `${d}/${m}/${a}`;

}

function obtenerLugarEntrega(){

    const select = document.getElementById("cliente");

    if(select.value === "__otro__"){

        return document
            .getElementById("clienteOtro")
            .value
            .trim();

    }

    return select.value.trim();

}

function generarPDF(){

    if(registros.length === 0){

        alert("No hay registros.");

        return;
    }

    const { jsPDF } = window.jspdf;

    // Carta, en puntos (612 x 792)
    const doc = new jsPDF({
        unit: "pt",
        format: "letter"
    });

    const valor = id =>
        document.getElementById(id).value.trim();

    const cliente = obtenerLugarEntrega();
    const fecha   = formatearFecha(valor("fechaEntrega"));

    const COLOR_TEXTO   = [30, 41, 59];
    const COLOR_LINEA   = [148, 163, 184];
    const COLOR_HEADER  = [238, 242, 247];

    const MARGEN_IZQ = 36;
    const MARGEN_DER = 576;

    /* ---------- Utilidades de dibujo ---------- */

    // Texto sobre una línea (campo para llenar)
    function campo(texto, x1, x2, y){

        doc.setDrawColor(...COLOR_LINEA);
        doc.setLineWidth(0.6);
        doc.line(x1, y, x2, y);

        if(texto){
            doc.setFont("helvetica", "normal");
            doc.setFontSize(9);
            doc.setTextColor(...COLOR_TEXTO);
            doc.text(String(texto), x1 + 4, y - 3);
        }

    }

    /* ---------- Bloques que se repiten en cada hoja ---------- */

    const FILAS_POR_HOJA = 17;

    const totalHojas = Math.max(
        1,
        Math.ceil(registros.length / FILAS_POR_HOJA)
    );

    function dibujarEncabezado(numHoja){

        const logoW = 160;
        const logoH = logoW / LOGO_RATIO;

        doc.addImage(
            LOGO_BASE64,
            "JPEG",
            MARGEN_IZQ,
            29,
            logoW,
            logoH
        );

        doc.setFont("helvetica", "bold");
        doc.setFontSize(24);
        doc.setTextColor(...COLOR_TEXTO);
        doc.text("HOJA DE ENTREGA", 232, 50);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.text("CONTROL DE ECOFILTROS", 232, 74);

        doc.setFontSize(9);
        doc.text("Fecha:", 426, 91);
        campo(fecha, 461, MARGEN_DER, 93);

        // Número de hoja (esquina superior derecha)
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.text(
            `Hoja ${numHoja}/${totalHojas}`,
            MARGEN_DER,
            22,
            { align: "right" }
        );

        // Línea separadora
        doc.setDrawColor(...COLOR_LINEA);
        doc.setLineWidth(0.6);
        doc.line(MARGEN_IZQ, 110, MARGEN_DER, 110);

        // Lugar de entrega
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(...COLOR_TEXTO);
        doc.text("Lugar de entrega:", MARGEN_IZQ, 134);
        campo(cliente, 124, MARGEN_DER, 137);

    }

    function dibujarFirmas(y){

        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.setTextColor(...COLOR_TEXTO);
        doc.text("ENTREGA", MARGEN_IZQ, y);
        doc.text("RECIBE", 323, y);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);

        doc.text("Nombre:", MARGEN_IZQ, y + 24);
        campo("Distribuidora SHADDAI", 97, 261, y + 26);

        doc.text("Sello:", 323, y + 24);
        campo("", 395, 551, y + 26);

        doc.text("Firma:", MARGEN_IZQ, y + 49);
        campo("", 97, 261, y + 51);

        doc.text("Firma:", 323, y + 49);
        campo("", 385, 551, y + 51);

    }

    /* ---------- Una hoja por cada bloque de filtros ---------- */

    for(let hoja = 0; hoja < totalHojas; hoja++){

        if(hoja > 0){
            doc.addPage();
        }

        dibujarEncabezado(hoja + 1);

        const inicio = hoja * FILAS_POR_HOJA;

        const cuerpo = registros
            .slice(inicio, inicio + FILAS_POR_HOJA)
            .map((r, i) => {

                const estadoObs = [r.estado, r.observacion]
                    .filter(x => x && x.trim())
                    .join(" - ");

                return [
                    inicio + i + 1,
                    r.modelo || "",
                    r.codigo,
                    r.token,
                    estadoObs
                ];

            });

        // Completa con filas vacías para que todas las hojas se vean igual
        while(cuerpo.length < FILAS_POR_HOJA){
            cuerpo.push(["", "", "", "", ""]);
        }

        doc.autoTable({

            startY: 160,

            margin: {
                left: 34,
                right: 34,
                top: 40,
                bottom: 40
            },

            tableWidth: 544,

            head: [[
                "No.",
                "Modelo / línea",
                "Código de barras",
                "Token",
                "Estado / observación"
            ]],

            body: cuerpo,

            theme: "grid",

            styles: {
                font: "helvetica",
                fontSize: 9,
                textColor: COLOR_TEXTO,
                lineColor: COLOR_LINEA,
                lineWidth: 0.5,
                cellPadding: { top: 4, bottom: 4, left: 8, right: 6 },
                valign: "middle",
                minCellHeight: 28
            },

            headStyles: {
                fillColor: COLOR_HEADER,
                textColor: COLOR_TEXTO,
                fontStyle: "bold",
                minCellHeight: 33
            },

            columnStyles: {
                0: { cellWidth: 34 },
                1: { cellWidth: 143 },
                2: { cellWidth: 130 },
                3: { cellWidth: 81 },
                4: { cellWidth: 156 }
            }

        });

        dibujarFirmas(697);

    }

    const nombreArchivo =
        `Hoja de entrega ${cliente} ${fecha.replace(/\//g, "-")}`
        .replace(/[\\/:*?"<>|]/g, "")
        .replace(/\s+/g, " ")
        .trim();

    doc.setProperties({ title: nombreArchivo });

    doc.save(`${nombreArchivo}.pdf`);

}

/* ==========================
   EVENTOS
========================== */

document
.getElementById(
    "btnEscanear"
)
.addEventListener(
    "click",
    iniciarScanner
);

document
.getElementById(
    "btnUsarCodigoManual"
)
.addEventListener(
    "click",
    usarCodigoManual
);

document
.getElementById(
    "codigoManual"
)
.addEventListener(
    "keypress",
    e=>{

        if(
            e.key === "Enter"
        ){

            usarCodigoManual();

        }

    }
);

document
.getElementById(
    "guardarFiltro"
)
.addEventListener(
    "click",
    guardarFiltro
);

document
.getElementById(
    "btnNuevaEntrega"
)
.addEventListener(
    "click",
    nuevaEntrega
);

document
.getElementById(
    "btnGenerarPDF"
)
.addEventListener(
    "click",
    generarPDF
);

document
.getElementById(
    "cliente"
)
.addEventListener(
    "change",
    e => {

        const otro =
            document.getElementById(
                "clienteOtro"
            );

        const mostrar =
            e.target.value === "__otro__";

        otro.style.display =
            mostrar ? "block" : "none";

        if(mostrar){
            otro.focus();
        }

    }
);