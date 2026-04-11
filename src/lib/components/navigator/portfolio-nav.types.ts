import type { Component } from 'svelte';

export type PortfolioMainNavSection = {
  id: string;
  label: string;
  icon?: Component;
};

export type PortfolioMainNavItem = {
  href: string;
  label: string;
  icon?: Component;
  sections?: PortfolioMainNavSection[];
};

export type PortfolioSideLinkItem = {
  href: string;
  label: string;
};
