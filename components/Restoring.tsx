/** Shown instead of an exhibit image that isn't in public/ yet: never a broken image. */
export function Restoring({ alt }: { alt: string }) {
  return (
    <div className="restoring" role="img" aria-label={`Image en cours de restauration. ${alt}`}>
      <p className="m-0">
        <strong>Souvenir en restauration</strong>
        L&apos;image revient bientôt.
      </p>
    </div>
  )
}
