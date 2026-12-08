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

        document.getElementById(
            "fechaEntrega"
        ).value =
        new Date()
        .toISOString()
        .split("T")[0];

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

            <td>${registro.token}</td>

            <td>${registro.estado}</td>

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

        token:
        document
        .getElementById(
            "token"
        )
        .value
        .trim(),

        estado:
        document
        .getElementById(
            "estado"
        )
        .value,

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

function generarPDF(){

    if(
        registros.length === 0
    ){

        alert(
            "No hay registros."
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
    .value;

    const direccion =
    document
    .getElementById(
        "direccion"
    )
    .value;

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
    .value;

    const fecha =
    document
    .getElementById(
        "fechaEntrega"
    )
    .value;

    doc.setFontSize(
        18
    );

    doc.text(
        "HOJA DE ENTREGA DE ECOFILTROS",
        35,
        18
    );

    doc.setFontSize(
        11
    );

    doc.text(
        `No. Entrega: ${numeroEntrega}`,
        15,
        35
    );

    doc.text(
        `Fecha: ${fecha}`,
        140,
        35
    );

    doc.text(
        `Destino: ${destino}`,
        15,
        45
    );

    doc.text(
        `Cliente: ${cliente}`,
        15,
        55
    );

    doc.text(
        `Lugar: ${direccion}`,
        15,
        65
    );

    doc.autoTable({

        startY: 80,

        head:[[
            "No.",
            "Código",
            "Token",
            "Estado",
            "Observación"
        ]],

        body:

        registros.map(
            (
                r,
                i
            ) => [

                i + 1,

                r.codigo,

                r.token,

                r.estado,

                r.observacion

            ]
        )

    });

    const finalY =
        doc.lastAutoTable.finalY;

    doc.text(
        "ENTREGA",
        25,
        finalY + 25
    );

    doc.text(
        "RECIBE",
        130,
        finalY + 25
    );

    doc.line(
        20,
        finalY + 45,
        90,
        finalY + 45
    );

    doc.line(
        120,
        finalY + 45,
        190,
        finalY + 45
    );

    doc.text(
        "Firma",
        50,
        finalY + 52
    );

    doc.text(
        "Firma",
        150,
        finalY + 52
    );

    doc.save(
        `Entrega_${numeroEntrega}.pdf`
    );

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