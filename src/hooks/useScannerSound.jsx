import scannerSound from "@assets/sounds/scanner.mp3";

export const useScannerSound = () => {
  const functionReproducirSonido = () => {
    // Crear un nuevo objeto de audio
    const audio = new Audio(scannerSound);

    // Definir una función para reproducir el audio
    const reproducir = () => {
      audio.currentTime = 0; // Reiniciar el audio
      audio.play(); // Reproducir el audio
    };

    reproducir();

    // Detener y eliminar el objeto de audio después de la reproducción
    setTimeout(() => {
      audio.pause(); // Pausar el audio
      audio.src = ""; // Eliminar la fuente del audio para liberar los recursos
    }, 1500);
  };

  return { functionReproducirSonido };
};
