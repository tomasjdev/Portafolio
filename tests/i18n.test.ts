import { describe, expect, it } from 'vitest';
import { languages, localize, routeFor, switchLangPath } from '../src/lib/i18n';

describe('i18n', () => {
  it('lists languages', () => {
    expect(languages).toEqual(['es', 'en']);
  });
  it('localize picks the language', () => {
    expect(localize({ es: 'a', en: 'b' }, 'en')).toBe('b');
    expect(localize({ es: 'a', en: 'b' }, 'es')).toBe('a');
  });
  it('routeFor builds routes', () => {
    expect(routeFor('en', 'project', 'te-cuido', '/Portafolio')).toBe('/Portafolio/en/projects/te-cuido/');
    expect(routeFor('es', 'home')).toBe('/');
    expect(routeFor('en', 'home')).toBe('/en/');
    expect(routeFor('es', 'project', 'x')).toBe('/proyectos/x/');
    expect(routeFor('es', 'home', undefined, '/Portafolio')).toBe('/Portafolio/');
  });
  it('switchLangPath maps detail pages to the same slug', () => {
    expect(switchLangPath('/proyectos/te-cuido/')).toBe('/en/projects/te-cuido/');
    expect(switchLangPath('/en/projects/te-cuido/')).toBe('/proyectos/te-cuido/');
  });
  it('switchLangPath maps home to home', () => {
    expect(switchLangPath('/en/', '')).toBe('/');
    expect(switchLangPath('/')).toBe('/en/');
  });
  it('switchLangPath works with a base', () => {
    expect(switchLangPath('/Portafolio/', '/Portafolio')).toBe('/Portafolio/en/');
    expect(switchLangPath('/Portafolio/en/', '/Portafolio')).toBe('/Portafolio/');
    expect(switchLangPath('/Portafolio/proyectos/te-cuido/', '/Portafolio')).toBe('/Portafolio/en/projects/te-cuido/');
    expect(switchLangPath('/Portafolio/en/projects/te-cuido/', '/Portafolio')).toBe('/Portafolio/proyectos/te-cuido/');
  });
});
