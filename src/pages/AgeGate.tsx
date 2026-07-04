interface Props {
  onConfirm: () => void
}

export default function AgeGate({ onConfirm }: Props) {
  return (
    <div className="agegate">
      <img src="/icons/icon.svg" alt="" className="agegate-logo" />
      <h1>Alcova</h1>
      <p className="agegate-tagline">
        Poses, luz e cenário para fotografia íntima — com criatividade, bom gosto e privacidade.
      </p>

      <div className="agegate-box">
        <div className="notice" style={{ textAlign: 'left' }}>
          Este app contém conteúdo adulto sobre fotografia íntima e é destinado exclusivamente a
          maiores de 18 anos.
        </div>
        <button className="btn btn-primary btn-block" onClick={onConfirm}>
          Tenho 18 anos ou mais — entrar
        </button>
        <a className="btn btn-ghost btn-block" href="https://www.google.com">
          Sou menor de 18 — sair
        </a>
      </div>

      <p className="agegate-legal">
        Suas fotos nunca saem do seu aparelho: o Alcova não tem servidor, não pede cadastro e não
        coleta dados. Ao entrar, você confirma ser maior de idade na sua jurisdição.
      </p>
    </div>
  )
}
