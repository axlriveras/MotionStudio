import type {Theme} from './schema';

/** Starting points for art direction; these are deliberately not brand identities. */
export const editorialDark: Theme = {
  background:'#101419', foreground:'#F1EEE5', accent:'#FF6256', secondary:'#74C6D8',
  muted:'#AAB5BC', font:'Arial, sans-serif', displayFont:'Georgia, serif',
  grain:0.22, grid:true, vignette:0.32,
};
export const editorialLight: Theme = {
  background:'#F2EEE4', foreground:'#172229', accent:'#B82D29', secondary:'#24617A',
  muted:'#54656B', font:'Arial, sans-serif', displayFont:'Georgia, serif',
  grain:0.12, grid:false, vignette:0.06,
};
export const minimal: Theme = {
  background:'#101010', foreground:'#FFFFFF', accent:'#E2AC50', secondary:'#A2C9BE',
  muted:'#C3C3C3', font:'Arial, sans-serif', displayFont:'Arial, sans-serif',
  grain:0, grid:false, vignette:0,
};
