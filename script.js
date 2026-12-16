const companeros = [
  { id: 1, img: 'img/Ricardo.jpg', corto: 'Ricardo.', completo: 'Ricardo', recuerdo: 'Siempre listo para programar y armar los proyectos del equipo.' },
  { id: 2, img: 'img/Santiago.jpg', corto: 'Santiago', completo: 'Santiago', recuerdo: 'Cada día es otra hoja en blanco, tú eliges qué dibujar ahí.' },
  { id: 3, img: 'img/Anabel.jpg', corto: 'Anabel', completo: 'Anabel Texcahua Rodriguez', recuerdo: 'La ingeniería de software no se trata solo de hacer que algo funcione hoy, sino de diseñar la arquitectura invisible que sostendrá el mañana.' },
  { id: 4, img: 'img/Claudia.jpg', corto: 'Claudia', completo: 'Claudia Berenice Escutia Guerrero', recuerdo: 'Diseñando la lógica detrás del mundo digital, un proyecto a la vez.' },
  { id: 5, img: 'img/Raul.jpg', corto: 'Raul', completo: 'Raul Ovando Espinoza', recuerdo: 'Donde otros ven problemas complejos, la ingeniería de software diseña soluciones que perduran.' },
  { id: 6, img: 'img/Roberto.jpg', corto: 'Roberto', completo: 'Roberto musicstormy', recuerdo: 'Siempre constante y adelante' },
  { id: 7, img: 'img/Mayra.jpg', corto: 'Mayra', completo: 'Mayra', recuerdo: 'Suerte compañeros jaja. No reprueben, como yo 😞" jaj' },
  { id: 8, img: 'img/Mario.jpg', corto: 'Mario', completo: 'Mario Caleb Alvarez', recuerdo: 'No eres lo que la vida hizo de ti, sino lo que decides hacer con lo que te dejó' },
  { id: 9, img: 'img/Moises.jpg', corto: 'Moises', completo: 'Moises Garcia', recuerdo: 'Un paso a la vez también cuenta.' },
  { id: 10, img: 'img/Alicia.jpg', corto: 'Alicia', completo: 'Alicia Mendoza', recuerdo: 'No tengo el camino resuelto, pero si las ganas de llegar lejos!' },
  { id: 11, img: 'img/Erik.jpg', corto: 'Erik', completo: 'Erik Rodriguez', recuerdo: '"El futuro depende de lo que hagas hoy' },
  { id: 12, img: 'img/Francisco.jpg', corto: 'Francisco', completo: 'Francisco', recuerdo: 'Es de mala educación preguntar algo que puedes googlear' }
];

// Duplicamos el arreglo automáticamente para crear los pares
let vector = [...companeros, ...companeros];
let cartas_pares = [];
let cartas_abiertas = [];

// --- Motor de efectos de sonido (Web Audio API - Funciona 100% offline) ---
let sonidoActivo = true;
const AudioContextClass = window.AudioContext || window.webkitAudioContext;
const audioCtx = AudioContextClass ? new AudioContextClass() : null;

function tocarNota(frecuencia, duracion, tipo = 'sine', retraso = 0) {
  if (!sonidoActivo || !audioCtx) return;
  if (audioCtx.state === 'suspended') audioCtx.resume();

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = tipo;
  osc.frequency.setValueAtTime(frecuencia, audioCtx.currentTime + retraso);

  gain.gain.setValueAtTime(0.15, audioCtx.currentTime + retraso);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + retraso + duracion);

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start(audioCtx.currentTime + retraso);
  osc.stop(audioCtx.currentTime + retraso + duracion);
}

const sonidos = {
  voltear: () => tocarNota(520, 0.09, 'sine'),
  acierto: () => {
    tocarNota(523.25, 0.14, 'triangle', 0);    // Do
    tocarNota(659.25, 0.22, 'triangle', 0.11); // Mi
  },
  error: () => {
    tocarNota(240, 0.14, 'sawtooth', 0);
    tocarNota(190, 0.20, 'sawtooth', 0.12);
  },
  victoria: () => {
    tocarNota(523.25, 0.15, 'triangle', 0);    // Do
    tocarNota(659.25, 0.15, 'triangle', 0.14); // Mi
    tocarNota(783.99, 0.15, 'triangle', 0.28); // Sol
    tocarNota(1046.5, 0.40, 'triangle', 0.42); // Do agudo
  }
};

class Juego {
  constructor() {}

  newBoard() {
    let out = "";
    mezclar(vector);
    for (let i = 0; i < vector.length; i++) {
      out += `<div id="caja_${i}"></div>`;
    }
    document.getElementById('memory_board').innerHTML = out;

    for (let i = 0; i < vector.length; i++) {
      document.getElementById(`caja_${i}`).addEventListener('click', this.getClick);
    }
  }

  getClick() {
    let i = parseInt(this.getAttribute('id').substring(5));

    if (cartas_pares.length < 2 && !cartas_abiertas.includes(this.id) && !cartas_pares.some(c => c.cajaId === this.id)) {
      const datos = vector[i];
      const cartaActual = document.getElementById(`caja_${i}`);

      cartaActual.style.backgroundImage = `url('${datos.img}')`;
      cartaActual.innerHTML = `<span class="etiqueta-carta">${datos.corto}</span>`;
      sonidos.voltear();

      cartas_pares.push({
        idCompanero: datos.id,
        cajaId: this.id,
        datos: datos
      });

      if (cartas_pares.length === 2) {
        if (cartas_pares[0].idCompanero === cartas_pares[1].idCompanero) {
          const parEncontrado = cartas_pares[0].datos;
          cartas_abiertas.push(cartas_pares[0].cajaId, cartas_pares[1].cajaId);

          // Actualiza el párrafo de recuerdo debajo del tablero
          document.getElementById("tarjeta-recuerdo").innerHTML = `
            <strong>${parEncontrado.completo}</strong>
            ${parEncontrado.recuerdo}
          `;

          limpiar();

          if (cartas_abiertas.length === vector.length) {
            sonidos.victoria();
            const board = document.getElementById("memory_board");
            document.getElementById("fin").innerHTML = "¡¡Felicidades!! Encontraste a todos los compañeros del 2.º Semestre";
            board.innerHTML = "";
            board.style.display = "block";
            board.style.width = "95%";
            board.style.maxWidth = "965px";
            board.style.aspectRatio = "965 / 515";
            board.style.backgroundImage = "url('img/fin.jpg')";
            board.style.backgroundSize = "cover";
            board.style.backgroundPosition = "center";
            document.getElementById("autor").innerHTML = "Recuerdo 2.º Semestre UnADM · Desarrollado por ricodicaito";
            document.getElementById("btn-reiniciar").style.display = "block";
          } else {
            sonidos.acierto();
          }
        } else {
          sonidos.error();
          setTimeout(volver, 850);
        }
      }
    }
  }
}

const mezclar = (array) => {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
};

const volver = () => {
  cartas_pares.forEach(carta => {
    const el = document.getElementById(carta.cajaId);
    el.style.backgroundImage = "url('img/donde.jpg')";
    el.innerHTML = "";
  });
  limpiar();
};

const limpiar = () => {
  cartas_pares.length = 0;
};

const reiniciarJuego = () => {
  const board = document.getElementById("memory_board");
  cartas_pares.length = 0;
  cartas_abiertas.length = 0;

  document.getElementById("fin").innerHTML = "";
  document.getElementById("autor").innerHTML = "";
  document.getElementById("tarjeta-recuerdo").innerHTML = "Voltea las cartas para encontrar los pares y ver el recuerdo de cada compañero.";
  document.getElementById("btn-reiniciar").style.display = "none";

  board.removeAttribute("style");
  juego.newBoard();
};

// Control del botón de silenciar/activar sonido
const btnSonido = document.getElementById('btn-sonido');
if (btnSonido) {
  btnSonido.addEventListener('click', function() {
    sonidoActivo = !sonidoActivo;
    btnSonido.textContent = sonidoActivo ? '🔊 Sonido: Activado' : '🔇 Sonido: Silenciado';
    btnSonido.classList.toggle('silenciado', !sonidoActivo);
  });
}

const juego = new Juego();
juego.newBoard();

