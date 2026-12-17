const MAX_REPLAYS = 2;

export function withTrainingReplay(main, render) {
  let remaining = MAX_REPLAYS, cleanup;
  const restart = () => {
    cleanup?.();
    cleanup = render(replay);
  };
  const replay = {
    restart,
    button: () => remaining
      ? `<button class="btn" id="again" title="Повторов осталось ${remaining}">Ещё раз</button>`
      : '<span class="muted small">Оба повтора использованы</span>',
    bind() {
      const button = main.querySelector('#again');
      if (!button) return;
      button.onclick = () => {
        if (!remaining || !button.isConnected) return;
        button.disabled = true;
        remaining--;
        restart();
      };
    }
  };
  restart();
  return () => cleanup?.();
}
