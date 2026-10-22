<script lang="ts">
import ImprintSection from '#lib/components/imprint/ImprintSection.svelte';
import PortfolioBottomScrollInset from '#lib/components/portfolio/PortfolioBottomScrollInset.svelte';

import type { PageProps } from './$types';

let { data }: PageProps = $props();
</script>

<svelte:head>
  <title>Impressum — Rechtliche Angaben</title>
  <meta
    name="description"
    content="Impressum und Pflichtangaben: Anbieterkennzeichnung, Kontakt, Verantwortlichkeit für Inhalte und Links sowie Urheberrecht."
  />
</svelte:head>

<PortfolioBottomScrollInset>
  <div class="container mx-auto px-4 py-12 md:py-16">
    <article
      class="mx-auto max-w-3xl rounded-xl border border-border bg-card p-6 shadow-sm md:p-10"
    >
      <header class="border-b border-border pb-6">
        <h1 class="text-3xl font-bold tracking-tight md:text-4xl">Impressum</h1>
      </header>

      <div class="mt-8 space-y-10 text-foreground">
        <ImprintSection title="Angaben gemäß § 5 TMG" headingId="imprint-tmg">
          <address class="not-italic leading-relaxed text-muted-foreground">
            <p>Philipp Molitor</p>
            <p>Hamburg</p>
            <p>Deutschland</p>
          </address>
        </ImprintSection>

        <ImprintSection title="Kontakt" headingId="imprint-contact">
          <div class="space-y-1 leading-relaxed text-muted-foreground">
            <p class="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>E-Mail:</span>
              {#if data.contactEmailImage}
                <img
                  src={data.contactEmailImage}
                  alt=""
                  role="presentation"
                  class="inline-block h-1lh w-auto max-w-full object-contain align-middle"
                />
              {/if}
            </p>
          </div>
        </ImprintSection>

        <ImprintSection
          title="Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV"
          headingId="imprint-content-resp"
        >
          <p class="leading-relaxed text-muted-foreground">
            Philipp Molitor
            <br />
            Hamburg
            <br />
            Deutschland
          </p>
        </ImprintSection>

        <ImprintSection title="Haftung für Inhalte" headingId="imprint-liability-content">
          <p class="leading-relaxed text-muted-foreground">
            Als Diensteanbieter sind wir gemäß § 7 Abs. 1 TMG für eigene Inhalte auf diesen Seiten
            nach den allgemeinen Gesetzen verantwortlich. Nach §§ 8 bis 10 TMG sind wir als
            Diensteanbieter jedoch nicht verpflichtet, übermittelte oder gespeicherte fremde
            Informationen zu überwachen oder nach Umständen zu forschen, die auf eine rechtswidrige
            Tätigkeit hinweisen.
          </p>
          <p class="leading-relaxed text-muted-foreground">
            Verpflichtungen zur Entfernung oder Sperrung der Nutzung von Informationen nach den
            allgemeinen Gesetzen bleiben hiervon unberührt. Eine diesbezügliche Haftung ist erst ab
            dem Zeitpunkt der Kenntnis einer konkreten Rechtsverletzung möglich. Bei Bekanntwerden
            von entsprechenden Rechtsverletzungen werden wir diese Inhalte umgehend entfernen.
          </p>
        </ImprintSection>

        <ImprintSection title="Haftung für Links" headingId="imprint-liability-links">
          <p class="leading-relaxed text-muted-foreground">
            Unser Angebot enthält ggf. Links zu externen Websites Dritter, auf deren Inhalte wir
            keinen Einfluss haben. Deshalb können wir für diese fremden Inhalte auch keine Gewähr
            übernehmen. Für die Inhalte der verlinkten Seiten ist stets der jeweilige Anbieter oder
            Betreiber der Seiten verantwortlich.
          </p>
          <p class="leading-relaxed text-muted-foreground">
            Die verlinkten Seiten wurden zum Zeitpunkt der Verlinkung auf mögliche Rechtsverstöße
            überprüft; rechtswidrige Inhalte waren zum Zeitpunkt der Verlinkung nicht erkennbar.
            Eine permanente inhaltliche Kontrolle der verlinkten Seiten ist jedoch ohne konkrete
            Anhaltspunkte einer Rechtsverletzung nicht zumutbar. Bei Bekanntwerden von
            Rechtsverletzungen werden wir derartige Links umgehend entfernen.
          </p>
        </ImprintSection>

        <ImprintSection title="Urheberrecht" headingId="imprint-copyright">
          <p class="leading-relaxed text-muted-foreground">
            Die durch die Seitenbetreiber erstellten Inhalte und Werke auf diesen Seiten unterliegen
            dem deutschen Urheberrecht. Die Vervielfältigung, Bearbeitung, Verbreitung und jede Art
            der Verwertung außerhalb der Grenzen des Urheberrechts bedürfen der schriftlichen
            Zustimmung des jeweiligen Autors bzw. Erstellers. Downloads und Kopien dieser Seite sind
            nur für den privaten, nicht kommerziellen Gebrauch gestattet.
          </p>
          <p class="leading-relaxed text-muted-foreground">
            Soweit die Inhalte auf dieser Seite nicht vom Betreiber erstellt wurden, werden die
            Urheberrechte Dritter beachtet. Insbesondere werden Inhalte Dritter als solche
            gekennzeichnet. Sollten Sie trotzdem auf eine Urheberrechtsverletzung aufmerksam werden,
            bitten wir um einen entsprechenden Hinweis. Bei Bekanntwerden von Rechtsverletzungen
            werden wir derartige Inhalte umgehend entfernen.
          </p>
        </ImprintSection>
      </div>
    </article>
  </div>
</PortfolioBottomScrollInset>
