document.addEventListener("DOMContentLoaded", function () {
  const container = document.querySelector(".container");

  // Función para mezclar aleatoriamente un array
  const shuffleArray = (array) => {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  };

  const Main = () => {
    const state = {
      jugadores: "",
      numEquipos: 2,
      equipos: [],
    };

    const handleInputChange = (event) => {
      state.jugadores = event.target.value;
    };

    const handleNumEquiposChange = (event) => {
      state.numEquipos = Number(event.target.value);
    };

    const handleSubmit = (event) => {
      event.preventDefault();
      const jugadoresArray = state.jugadores
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);

      // Calcular cuántos jugadores debe tener cada equipo
      const jugadoresPorEquipo = Math.floor(
        jugadoresArray.length / state.numEquipos,
      );
      let jugadoresExtras = jugadoresArray.length % state.numEquipos; // Jugadores sobrantes

      // Mezclar aleatoriamente el array de jugadores
      const jugadoresMezclados = shuffleArray(jugadoresArray);

      // Repartir jugadores en equipos
      const equiposTemp = Array.from({ length: state.numEquipos }, () => []);

      let jugadorIndex = 0;
      for (let i = 0; i < state.numEquipos; i++) {
        let actualJugadoresPorEquipo = jugadoresPorEquipo;
        if (jugadoresExtras > 0) {
          actualJugadoresPorEquipo++;
          jugadoresExtras--;
        }
        for (let j = 0; j < actualJugadoresPorEquipo; j++) {
          if (jugadorIndex < jugadoresMezclados.length) {
            equiposTemp[i].push(jugadoresMezclados[jugadorIndex]);
            jugadorIndex++;
          }
        }
      }

      state.equipos = equiposTemp;

      // Enviar notificación al móvil
      const enviarNotificacion = async () => {
        let mensaje = "🏆 EQUIPOS ZUMBA 🏆\n\n";

        state.equipos.forEach((equipo, index) => {
          mensaje += `🔵 EQUIPO ${index + 1}\n`;

          equipo.forEach((jugador) => {
            mensaje += `• ${jugador}\n`;
          });

          mensaje += "\n";
        });

        try {
          const respuesta = await fetch(
            "https://zumba-notificaciones.kpurlu0ms.workers.dev/",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                message: mensaje.trim(),
              }),
            },
          );

          if (!respuesta.ok) {
            throw new Error("Error enviando notificación");
          }

          console.log("Notificación enviada correctamente");
        } catch (error) {
          console.error("No se pudo enviar la notificación:", error);
        }
      };

      enviarNotificacion();

      render();
    };

    const render = () => {
      const form = document.createElement("form");
      form.addEventListener("submit", handleSubmit);
      form.classList.add("form");

      const jugadoresInput = document.createElement("textarea");
      jugadoresInput.classList.add("form-control");
      jugadoresInput.setAttribute("name", "jugadores");
      jugadoresInput.setAttribute("cols", "50");
      jugadoresInput.setAttribute("rows", "10");
      jugadoresInput.setAttribute(
        "placeholder",
        "Escribe el nombre de los jugadores, uno por línea",
      );
      jugadoresInput.value = state.jugadores;
      jugadoresInput.addEventListener("input", handleInputChange);

      const numEquiposGroup = document.createElement("div");
      numEquiposGroup.classList.add("form-group");

      const numLabel = document.createElement("span");
      numLabel.classList.add("num-label");
      numLabel.textContent = "Selecciona el número de equipos:";
      numEquiposGroup.appendChild(numLabel);

      [2, 3, 4, 5, 6, 7, 8].forEach((num) => {
        const label = document.createElement("label");
        label.classList.add("radio-label");

        const input = document.createElement("input");
        input.setAttribute("type", "radio");
        input.setAttribute("name", "numEquipos");
        input.setAttribute("value", num);
        input.checked = state.numEquipos === num;
        input.classList.add("radio-input");
        input.addEventListener("change", handleNumEquiposChange);

        const span = document.createElement("span");
        span.classList.add("radio-custom");

        label.appendChild(input);
        label.appendChild(span);
        label.appendChild(document.createTextNode(num));

        numEquiposGroup.appendChild(label);
      });

      const submitBtn = document.createElement("button");
      submitBtn.setAttribute("type", "submit");
      submitBtn.classList.add("btn-submit");
      submitBtn.textContent = "Enviar";

      form.appendChild(jugadoresInput);
      form.appendChild(numEquiposGroup);
      form.appendChild(submitBtn);

      const equiposDiv = document.createElement("div");
      equiposDiv.classList.add("equipos");

      const mensajeDiv = document.createElement("div");
      mensajeDiv.classList.add("mensaje-equipos");

      const mensajeTitulo = document.createElement("h3");
      mensajeTitulo.textContent = "📋 Mensaje para compartir";

      const mensajeTexto = document.createElement("textarea");
      mensajeTexto.classList.add("mensaje-texto");
      mensajeTexto.readOnly = true;

      let mensaje = "🏆 EQUIPOS ZUMBA 🏆\n\n";

      state.equipos.forEach((equipo, index) => {
        mensaje += `🔵 EQUIPO ${index + 1}\n`;

        equipo.forEach((jugador) => {
          mensaje += `• ${jugador}\n`;
        });

        mensaje += "\n";
      });

      mensajeTexto.value = mensaje.trim();

      const copiarBtn = document.createElement("button");
      copiarBtn.type = "button";
      copiarBtn.classList.add("btn-copiar");
      copiarBtn.textContent = "📋 Copiar mensaje";

      copiarBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(mensajeTexto.value);

          copiarBtn.textContent = "✅ ¡Copiado!";

          setTimeout(() => {
            copiarBtn.textContent = "📋 Copiar mensaje";
          }, 2000);
        } catch (error) {
          mensajeTexto.select();
          document.execCommand("copy");
          copiarBtn.textContent = "✅ ¡Copiado!";
        }
      });

      mensajeDiv.appendChild(mensajeTitulo);
      mensajeDiv.appendChild(mensajeTexto);
      mensajeDiv.appendChild(copiarBtn);

      state.equipos.forEach((equipo, index) => {
        const equipoDiv = document.createElement("div");
        equipoDiv.classList.add("equipo");

        const h3 = document.createElement("h3");
        h3.textContent = `Equipo ${index + 1}`;
        equipoDiv.appendChild(h3);

        const ul = document.createElement("ul");
        ul.classList.add("jugadores");

        equipo.forEach((jugador, jugadorIndex) => {
          const li = document.createElement("li");
          li.textContent = jugador;
          ul.appendChild(li);
        });

        equipoDiv.appendChild(ul);
        equiposDiv.appendChild(equipoDiv);
      });

      container.innerHTML = "";
      container.appendChild(form);
      container.appendChild(equiposDiv);

      if (state.equipos.length > 0) {
        container.appendChild(mensajeDiv);
      }
    };

    render();
  };

  Main();
});
