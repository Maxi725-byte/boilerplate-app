import soundNotification1 from "@assets/sounds/notificacion.mp3";

export const useNotificationSound = () => {
  const functionReproducirSonido = () => {
    // Crear un nuevo objeto de audio
    const audio = new Audio(soundNotification1);

    // Definir una función para reproducir el audio
    const reproducir = () => {
      audio.currentTime = 0; // Reiniciar el audio
      audio.play(); // Reproducir el audio
    };

    // Reproducir el audio tres veces
    for (let i = 0; i < 1; i++) {
      setTimeout(reproducir, i * 1000);
    }

    // Detener y eliminar el objeto de audio después de la reproducción
    setTimeout(() => {
      audio.pause(); // Pausar el audio
      audio.src = ""; // Eliminar la fuente del audio para liberar los recursos
    }, 3000);
  };

  return { functionReproducirSonido };
};
