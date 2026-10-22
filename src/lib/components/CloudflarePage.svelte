<script module lang="ts">
export type CloudflarePageStatusKind = 'ok' | 'error';
export type CloudflarePageErrorSource = 'browser' | 'cloudflare' | 'host';

export type CloudflarePageColumnConfig = {
  status: CloudflarePageStatusKind;
  location: string;
  name: string;
  statusText: string;
};

export type CloudflarePageMoreInformation = {
  hidden: boolean;
  text: string;
  link: string;
  for: string;
};

export type CloudflarePagePerfSecBy = {
  text: string;
  link: string;
};

export type CloudflarePageProps = {
  title?: string;
  errorCode?: string;
  moreInformation?: Partial<CloudflarePageMoreInformation>;
  browserStatus?: Partial<CloudflarePageColumnConfig>;
  cloudflareStatus?: Partial<CloudflarePageColumnConfig>;
  hostStatus?: Partial<CloudflarePageColumnConfig>;
  errorSource?: CloudflarePageErrorSource;
  whatHappened?: string;
  whatCanIDo?: string;
  perfSecBy?: Partial<CloudflarePagePerfSecBy>;
};
</script>

<script lang="ts">
import { cn } from '#lib/utils/ui.js';

import { m } from '#lib/i18n/messages.js';

const DEFAULT_HEADER_TIMESTAMP = '2026-04-10 20:49:20 UTC';
const DEFAULT_RAY_ID = '0123456789abcdef';
const DEFAULT_FOOTER_IP = '1.1.1.1';
let {
  title,
  errorCode,
  moreInformation,
  browserStatus,
  cloudflareStatus,
  hostStatus,
  errorSource,
  whatHappened,
  whatCanIDo,
  perfSecBy,
}: CloudflarePageProps = $props();

const cloudflareHome = $derived(m.cloudflare__visit_info_url());

const resolvedTitle = $derived(title ?? m.cloudflare__error_title());
const resolvedErrorCode = $derived(errorCode ?? m.cloudflare__error_code_default());
const resolvedWhatHappened = $derived(whatHappened ?? m.cloudflare__what_happened_description());
const resolvedWhatCanIDo = $derived(whatCanIDo ?? m.cloudflare__what_can_i_do_description());
const resolvedErrorSource = $derived(errorSource ?? 'host');

const resolvedMoreInformation = $derived({
  hidden: false,
  text: m.cloudflare__visit_info_link(),
  link: cloudflareHome,
  for: m.cloudflare__more_information_for(),
  ...(moreInformation ?? {}),
});

const resolvedBrowserStatus = $derived({
  status: 'ok' as CloudflarePageStatusKind,
  location: m.cloudflare__browser_label(),
  name: m.cloudflare__browser_title(),
  statusText: m.cloudflare__status_working(),
  ...(browserStatus ?? {}),
});

const resolvedCloudflareStatus = $derived({
  status: 'ok' as CloudflarePageStatusKind,
  location: m.cloudflare__cloudflare_location(),
  name: m.cloudflare__cloudflare_title(),
  statusText: m.cloudflare__status_working(),
  ...(cloudflareStatus ?? {}),
});

const resolvedHostStatus = $derived({
  status: 'error' as CloudflarePageStatusKind,
  location: m.cloudflare__website_label(),
  name: m.cloudflare__host_title(),
  statusText: m.cloudflare__status_error(),
  ...(hostStatus ?? {}),
});

const resolvedPerfSecBy = $derived({
  text: m.cloudflare__performance_brand(),
  link: cloudflareHome,
  ...(perfSecBy ?? {}),
});

const moreInfoHref = $derived(resolvedMoreInformation.link.trim() || cloudflareHome);
const perfHref = $derived(resolvedPerfSecBy.link.trim() || cloudflareHome);
const perfLabel = $derived(resolvedPerfSecBy.text.trim() || m.cloudflare__performance_brand());

let ipRevealed = $state(false);

type ColumnRole = 'browser' | 'cloudflare' | 'host';

function errorSourceClass(role: ColumnRole): string {
  return resolvedErrorSource === role ? 'cf-error-source' : '';
}

function serviceIconClass(role: ColumnRole): string {
  switch (role) {
    case 'browser':
      return 'cf-icon-browser';
    case 'cloudflare':
      return 'cf-icon-cloud';
    default:
      return 'cf-icon-server';
  }
}

function healthBadgeClass(status: CloudflarePageStatusKind): string {
  return status === 'ok' ? 'cf-icon-ok' : 'cf-icon-error';
}

function statusTextColorClass(status: CloudflarePageStatusKind): string {
  return status === 'ok' ? 'text-[#9bca3e]' : 'text-[#bd2426]';
}

function columnHeadingColorClass(role: ColumnRole): string {
  return role === 'cloudflare' ? 'text-[#2f7bbf]' : 'text-[#999]';
}
</script>

<style>
.cf-wrapper {
  color-scheme: light;
}

.clearfix::after {
  content: '';
  display: table;
  clear: both;
}

.cf-gradient-bar {
  background-image: linear-gradient(to bottom, #dedede, #ebebeb 3%, #ebebeb 97%, #dedede);
}

.cf-error-source::after {
  position: absolute;
  background-color: #fff;
  width: 2.5rem;
  height: 2.5rem;
  transform: translateX(-50%) rotate(45deg);
  content: '';
  bottom: -1.75rem;
  left: 50%;
  margin-left: -1.25rem;
  box-shadow: 0 0 4px 4px #dedede;
}

@media screen and (max-width: 720px) {
  .cf-error-source::after {
    display: none;
  }
}

.cf-icon-browser {
  background-image: url(data:image/svg+xml;utf8,%3Csvg%20id%3D%22a%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%20100%2080.7362%22%3E%3Cpath%20d%3D%22M89.8358.1636H10.1642C4.6398.1636.1614%2C4.6421.1614%2C10.1664v60.4033c0%2C5.5244%2C4.4784%2C10.0028%2C10.0028%2C10.0028h79.6716c5.5244%2C0%2C10.0027-4.4784%2C10.0027-10.0028V10.1664c0-5.5244-4.4784-10.0028-10.0027-10.0028ZM22.8323%2C9.6103c1.9618%2C0%2C3.5522%2C1.5903%2C3.5522%2C3.5521s-1.5904%2C3.5522-3.5522%2C3.5522-3.5521-1.5904-3.5521-3.5522%2C1.5903-3.5521%2C3.5521-3.5521ZM12.8936%2C9.6103c1.9618%2C0%2C3.5522%2C1.5903%2C3.5522%2C3.5521s-1.5904%2C3.5522-3.5522%2C3.5522-3.5521-1.5904-3.5521-3.5522%2C1.5903-3.5521%2C3.5521-3.5521ZM89.8293%2C70.137H9.7312V24.1983h80.0981v45.9387ZM89.8293%2C16.1619H29.8524v-5.999h59.977v5.999Z%22%20style%3D%22fill%3A%20%23999%3B%22/%3E%3C/svg%3E);
}

.cf-icon-cloud {
  background-image: url(data:image/svg+xml;utf8,%3Csvg%20id%3D%22a%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%20152%2078.9141%22%3E%3Cpath%20d%3D%22M132.2996%2C77.9927v-.0261c10.5477-.2357%2C19.0305-8.8754%2C19.0305-19.52%2C0-10.7928-8.7161-19.5422-19.4678-19.5422-2.9027%2C0-5.6471.6553-8.1216%2C1.7987C123.3261%2C18.6624%2C105.3419.9198%2C83.202.9198c-17.8255%2C0-32.9539%2C11.5047-38.3939%2C27.4899-3.0292-2.2755-6.7818-3.6403-10.8622-3.6403-10.0098%2C0-18.1243%2C8.1145-18.1243%2C18.1243%2C0%2C1.7331.258%2C3.4033.7122%2C4.9905-.2899-.0168-.5769-.0442-.871-.0442-8.2805%2C0-14.993%2C6.7503-14.993%2C15.0772%2C0%2C8.2795%2C6.6381%2C14.994%2C14.8536%2C15.0701v.0054h.1069c.0109%2C0%2C.0215.0016.0325.0016s.0215-.0016.0325-.0016%22%20style%3D%22fill%3A%20%23999%3B%22/%3E%3C/svg%3E);
}

.cf-icon-server {
  background-image: url(data:image/svg+xml;utf8,%3Csvg%20id%3D%22a%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2095%2075%22%3E%3Cpath%20d%3D%22M94.0103%2C45.0775l-12.9885-38.4986c-1.2828-3.8024-4.8488-6.3624-8.8618-6.3619l-49.91.0065c-3.9995.0005-7.556%2C2.5446-8.8483%2C6.3295L1.0128%2C42.8363c-.3315.971-.501%2C1.9899-.5016%2C3.0159l-.0121%2C19.5737c-.0032%2C5.1667%2C4.1844%2C9.3569%2C9.3513%2C9.3569h75.2994c5.1646%2C0%2C9.3512-4.1866%2C9.3512-9.3512v-17.3649c0-1.0165-.1657-2.0262-.4907-2.9893ZM86.7988%2C65.3097c0%2C1.2909-1.0465%2C2.3374-2.3374%2C2.3374H9.9767c-1.2909%2C0-2.3374-1.0465-2.3374-2.3374v-18.1288c0-1.2909%2C1.0465-2.3374%2C2.3374-2.3374h74.4847c1.2909%2C0%2C2.3374%2C1.0465%2C2.3374%2C2.3374v18.1288Z%22%20style%3D%22fill%3A%20%23999%3B%22/%3E%3Ccircle%20cx%3D%2274.6349%22%20cy%3D%2256.1889%22%20r%3D%224.7318%22%20style%3D%22fill%3A%20%23999%3B%22/%3E%3Ccircle%20cx%3D%2259.1472%22%20cy%3D%2256.1889%22%20r%3D%224.7318%22%20style%3D%22fill%3A%20%23999%3B%22/%3E%3C/svg%3E);
}

.cf-icon-ok {
  background-image: url(data:image/svg+xml;utf8,%3Csvg%20id%3D%22a%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2048%2048%22%3E%3Ccircle%20cx%3D%2224%22%20cy%3D%2224%22%20r%3D%2223.4815%22%20style%3D%22fill%3A%20%239bca3e%3B%22/%3E%3Cpolyline%20points%3D%2217.453%2024.9841%2021.7183%2030.4504%2030.2076%2016.8537%22%20style%3D%22fill%3A%20none%3B%20stroke%3A%20%23fff%3B%20stroke-linecap%3A%20round%3B%20stroke-linejoin%3A%20round%3B%20stroke-width%3A%204px%3B%22/%3E%3C/svg%3E);
}

.cf-icon-error {
  background-image: url(data:image/svg+xml;utf8,%3Csvg%20id%3D%22a%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2047.9145%2047.9641%22%3E%3Ccircle%20cx%3D%2223.9572%22%20cy%3D%2223.982%22%20r%3D%2223.4815%22%20style%3D%22fill%3A%20%23bd2426%3B%22/%3E%3Cline%20x1%3D%2219.0487%22%20y1%3D%2219.0768%22%20x2%3D%2227.8154%22%20y2%3D%2228.8853%22%20style%3D%22fill%3A%20none%3B%20stroke%3A%20%23fff%3B%20stroke-linecap%3A%20round%3B%20stroke-linejoin%3A%20round%3B%20stroke-width%3A%203px%3B%22/%3E%3Cline%20x1%3D%2227.8154%22%20y1%3D%2219.0768%22%20x2%3D%2219.0487%22%20y2%3D%2228.8853%22%20style%3D%22fill%3A%20none%3B%20stroke%3A%20%23fff%3B%20stroke-linecap%3A%20round%3B%20stroke-linejoin%3A%20round%3B%20stroke-width%3A%203px%3B%22/%3E%3C/svg%3E);
}
</style>

<div
  class="cf-wrapper box-border min-h-dvh bg-white text-base font-[system-ui,-apple-system,BlinkMacSystemFont,'Segoe_UI',Roboto,'Helvetica_Neue',Arial,'Noto_Sans',sans-serif] text-[#404040] antialiased"
>
  <div id="cf-error-details" class="p-0">
    <header class="mx-auto mb-8 w-full max-w-240 pt-10 lg:w-full lg:px-8 lg:pt-6">
      <h1
        class="mr-2 inline-block font-light leading-tight text-[#404040] sm:mb-2 sm:block lg:text-6xl"
      >
        <span class="inline-block">{resolvedTitle}</span>
        <span
          class="ml-2 inline-flex items-center whitespace-nowrap rounded-full bg-[#d9d9d9] px-2 py-1.5 align-middle text-xs font-medium leading-none text-[#313131]"
        >
          {m.cloudflare__error_code_label({ code: resolvedErrorCode })}
        </span>
      </h1>
      {#if !resolvedMoreInformation.hidden}
        <div class="text-[15px] leading-normal">
          {m.cloudflare__visit_info()}
          <a
            class="text-[#2f7bbf] transition-colors duration-150 ease-out hover:text-[#f68b1f]"
            href={moreInfoHref}
            target="_blank"
            rel="noopener noreferrer"
          >
            {resolvedMoreInformation.text}
          </a>
          {resolvedMoreInformation.for}.
        </div>
      {/if}
      <div class="mt-3">{DEFAULT_HEADER_TIMESTAMP}</div>
    </header>

    <div class="cf-gradient-bar my-8">
      <div class="mx-auto w-full max-w-240 lg:w-full">
        <div class="clearfix max-[720px]:px-8">
          <div
            id="cf-browser-status"
            class={cn(
              'relative float-left w-1/3 overflow-hidden py-15 text-center max-[720px]:float-none max-[720px]:w-full max-[720px]:border-0 max-[720px]:border-b max-[720px]:border-solid max-[720px]:border-[#dedede] max-[720px]:p-0 max-[720px]:py-8 max-[720px]:text-left',
              errorSourceClass('browser'),
            )}
          >
            <div class="relative mb-10 max-[720px]:m-0">
              <span
                class={cn(
                  serviceIconClass('browser'),
                  'block h-20 max-[720px]:hidden bg-center bg-no-repeat',
                )}
              ></span>
              <span
                class={cn(
                  healthBadgeClass(resolvedBrowserStatus.status),
                  'absolute -bottom-4 -ml-6 left-1/2 h-12 w-12 max-[720px]:left-auto max-[720px]:right-0 max-[720px]:top-0',
                )}
              ></span>
            </div>
            <span class="block w-full truncate">{resolvedBrowserStatus.location}</span>
            <h3
              class={cn(
                'mt-3 block text-2xl font-light leading-[1.3] max-[720px]:mt-0',
                columnHeadingColorClass('browser'),
              )}
            >
              {resolvedBrowserStatus.name}
            </h3>
            <span
              class={cn(
                'text-2xl leading-[1.3]',
                statusTextColorClass(resolvedBrowserStatus.status),
              )}
            >
              {resolvedBrowserStatus.statusText}
            </span>
          </div>

          <div
            id="cf-cloudflare-status"
            class={cn(
              'relative float-left w-1/3 overflow-hidden py-15 text-center max-[720px]:float-none max-[720px]:w-full max-[720px]:border-0 max-[720px]:border-b max-[720px]:border-solid max-[720px]:border-[#dedede] max-[720px]:p-0 max-[720px]:py-8 max-[720px]:text-left',
              errorSourceClass('cloudflare'),
            )}
          >
            <div class="relative mb-10 max-[720px]:m-0">
              <span
                class={cn(
                  serviceIconClass('cloudflare'),
                  'block h-20 max-[720px]:hidden bg-center bg-no-repeat',
                )}
              ></span>
              <span
                class={cn(
                  healthBadgeClass(resolvedCloudflareStatus.status),
                  'absolute -bottom-4 -ml-6 left-1/2 h-12 w-12 max-[720px]:left-auto max-[720px]:right-0 max-[720px]:top-0',
                )}
              ></span>
            </div>
            <span class="block w-full truncate">{resolvedCloudflareStatus.location}</span>
            <h3
              class={cn(
                'mt-3 block text-2xl font-light leading-[1.3] max-[720px]:mt-0',
                columnHeadingColorClass('cloudflare'),
              )}
            >
              {resolvedCloudflareStatus.name}
            </h3>
            <span
              class={cn(
                'text-2xl leading-[1.3]',
                statusTextColorClass(resolvedCloudflareStatus.status),
              )}
            >
              {resolvedCloudflareStatus.statusText}
            </span>
          </div>

          <div
            id="cf-host-status"
            class={cn(
              'relative float-left w-1/3 overflow-hidden py-15 text-center max-[720px]:float-none max-[720px]:w-full max-[720px]:border-0 max-[720px]:p-0 max-[720px]:py-8 max-[720px]:text-left',
              errorSourceClass('host'),
            )}
          >
            <div class="relative mb-10 max-[720px]:m-0">
              <span
                class={cn(
                  serviceIconClass('host'),
                  'block h-20 max-[720px]:hidden bg-center bg-no-repeat',
                )}
              ></span>
              <span
                class={cn(
                  healthBadgeClass(resolvedHostStatus.status),
                  'absolute -bottom-4 -ml-6 left-1/2 h-12 w-12 max-[720px]:left-auto max-[720px]:right-0 max-[720px]:top-0',
                )}
              ></span>
            </div>
            <span class="block w-full truncate">{resolvedHostStatus.location}</span>
            <h3
              class={cn(
                'mt-3 block text-2xl font-light leading-[1.3] max-[720px]:mt-0',
                columnHeadingColorClass('host'),
              )}
            >
              {resolvedHostStatus.name}
            </h3>
            <span
              class={cn('text-2xl leading-[1.3]', statusTextColorClass(resolvedHostStatus.status))}
            >
              {resolvedHostStatus.statusText}
            </span>
          </div>
        </div>
      </div>
    </div>

    <div class="mx-auto mb-8 w-full max-w-240 lg:px-8">
      <div class="clearfix">
        <div
          class="float-left w-1/2 pr-6 leading-relaxed max-[720px]:float-none max-[720px]:w-full max-[720px]:pb-10 max-[720px]:pr-0"
        >
          <h2 class="mb-4 text-3xl font-normal leading-[1.3]">{m.cloudflare__what_happened()}</h2>
          <p class="text-[15px] leading-normal">{resolvedWhatHappened}</p>
        </div>
        <div class="float-left w-1/2 leading-relaxed max-[720px]:float-none max-[720px]:w-full">
          <h2 class="mb-4 text-3xl font-normal leading-[1.3]">{m.cloudflare__what_can_i_do()}</h2>
          <p class="text-[15px] leading-normal">{resolvedWhatCanIDo}</p>
        </div>
      </div>
    </div>

    <div
      class="cf-error-footer mx-auto w-full max-w-240 border-0 border-t border-solid border-[#ebebeb] py-10 text-center max-[639px]:px-8 max-[639px]:py-4 max-[639px]:text-left lg:w-full"
    >
      <p class="text-[13px]">
        <span class="max-[639px]:mb-1 max-[639px]:block">
          {m.cloudflare__ray_id()}
          <strong class="font-semibold">{DEFAULT_RAY_ID}</strong>
        </span>
        <span class="max-[639px]:hidden">&bull;</span>
        <span class="hidden max-[639px]:mb-1 max-[639px]:block">
          {m.cloudflare__your_ip()}
          {#if !ipRevealed}
            <button
              type="button"
              class="cursor-pointer border-0 bg-transparent p-0 font-inherit text-[#0051c3] transition-colors hover:text-[#ee730a]"
              onclick={() => {
                ipRevealed = true;
              }}
            >
              {m.cloudflare__reveal_ip()}
            </button>
          {:else}
            <span>{DEFAULT_FOOTER_IP}</span>
          {/if}
          <span class="max-[639px]:hidden">&bull;</span>
        </span>

        <span class="max-[639px]:mb-1 max-[639px]:block">
          <span>{m.cloudflare__performance_security()}</span>
          <a
            id="brand_link"
            class="text-[#0051c3] transition-colors duration-150 hover:text-[#f68b1f]"
            rel="noopener noreferrer"
            href={perfHref}
            target="_blank"
          >
            {perfLabel}
          </a>
        </span>
      </p>
    </div>
  </div>
</div>
