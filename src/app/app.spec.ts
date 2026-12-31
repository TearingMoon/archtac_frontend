import { By } from '@angular/platform-browser';
import { MapCanvas } from './features/map/map-canvas/map-canvas';
import { latLng } from 'leaflet';
import { AuthService } from './services/auth/auth.service';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter(routes),
        {
          provide: AuthService,
          useValue: {
            isAuthenticated: () => true,
            isAdmin: () => true,
            getUser: () => ({ username: 'Test' }),
            request: async (path: string, method: string, body: object) => {
              if (path.endsWith('/events'))
                return [{ unit: 'Alfa', operator: 'Test', time: 0, detail: '43' }];
              if (method === 'PUT') return { id: '1', ...body };
              return [
                {
                  id: '1',
                  name: 'Alfa',
                  type: 'Infantería',
                  coordinates: { x: 1, y: 2 },
                  status: 0,
                  color: 'green',
                  affiliation: 'friendly',
                },
              ];
            },
          },
        },
      ],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the routed application outlet', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('router-outlet')).toBeTruthy();
  });

  it('should navigate to a child view in the workspace', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/workspace/activity');

    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toContain('Actividad');
  });
  it('abre el alta en el punto del doble clic y mantiene la cámara al seleccionar', async () => {
    const harness = await RouterTestingHarness.create('/workspace/map');
    await harness.fixture.whenStable();
    harness.detectChanges();
    const page = harness.routeNativeElement!;
    const canvas: MapCanvas = harness.fixture.debugElement.query(
      By.directive(MapCanvas),
    ).componentInstance;
    const map = canvas.map;
    map.setView([40, -4], 7, { animate: false });
    const before = map.getCenter();
    expect(map.doubleClickZoom.enabled()).toBe(false);
    page.querySelector<HTMLButtonElement>('.marker')!.click();
    page.querySelector<HTMLButtonElement>('aside button[aria-pressed]')!.click();
    harness.detectChanges();
    expect(map.getZoom()).toBe(7);
    expect(map.getCenter().equals(before)).toBe(true);
    map.fire('dblclick', { latlng: latLng(40.12345, -3.54321) });
    harness.detectChanges();
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(page.querySelector<HTMLInputElement>('input[name=x]')?.value).toBe('-3.54321');
    expect(page.querySelector<HTMLInputElement>('input[name=y]')?.value).toBe('40.12345');
    expect(page.querySelectorAll('select[name=affiliation] option')).toHaveLength(4);
    expect(map.getZoom()).toBe(7);
  });
  it('envía la primera tecla al buscador y centra con doble clic en una unidad', async () => {
    const harness = await RouterTestingHarness.create('/workspace/map');
    await harness.fixture.whenStable();
    harness.detectChanges();
    const page = harness.routeNativeElement!;
    const canvas: MapCanvas = harness.fixture.debugElement.query(
      By.directive(MapCanvas),
    ).componentInstance;
    const map = canvas.map;
    map.setView([40, -4], 7, { animate: false });
    canvas.focusSurface();
    const surface = map.getContainer();
    surface.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', ctrlKey: true, bubbles: true }));
    expect(document.activeElement).toBe(surface);
    surface.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Á', bubbles: true, cancelable: true }),
    );
    harness.detectChanges();
    await harness.fixture.whenStable();
    const search = page.querySelector<HTMLInputElement>('input[type=search]')!;
    expect(document.activeElement).toBe(search);
    expect(search.value).toBe('Á');
    page.querySelector('.marker')!.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    harness.detectChanges();
    expect(map.getZoom()).toBe(15);
    expect(map.getCenter().equals(latLng(2, 1))).toBe(true);
    expect(page.querySelector('.editor')).toBeNull();
  });
  it('Escape cierra el alta vacía y conserva los datos introducidos', async () => {
    const harness = await RouterTestingHarness.create('/workspace/map');
    await harness.fixture.whenStable();
    harness.detectChanges();
    const page = harness.routeNativeElement!;
    const canvas: MapCanvas = harness.fixture.debugElement.query(
      By.directive(MapCanvas),
    ).componentInstance;
    const open = async () => {
      canvas.map.fire('dblclick', { latlng: latLng(40, -3) });
      harness.detectChanges();
      await harness.fixture.whenStable();
      harness.detectChanges();
    };
    const esc = () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      harness.detectChanges();
    };
    await open();
    esc();
    expect(page.querySelector('.editor')).toBeNull();
    await open();
    const name = page.querySelector<HTMLInputElement>('input[name=name]')!;
    name.value = 'Lince';
    name.dispatchEvent(new Event('input'));
    esc();
    expect(page.querySelector<HTMLInputElement>('input[name=name]')?.value).toBe('Lince');
  });
  it('edita una unidad desde el mapa y muestra el cambio en Actividad', async () => {
    const harness = await RouterTestingHarness.create('/workspace/map');
    await harness.fixture.whenStable();
    harness.detectChanges();
    const page = harness.routeNativeElement!;
    expect(page.querySelectorAll('.marker')).toHaveLength(1);
    page.querySelector<HTMLButtonElement>('.detail .primary')!.click();
    harness.detectChanges();
    await harness.fixture.whenStable();
    const x = page.querySelector<HTMLInputElement>('input[name=x]')!;
    x.value = '43';
    x.dispatchEvent(new Event('input'));
    harness.detectChanges();
    page.querySelector<HTMLButtonElement>('.editor .primary')!.click();
    harness.detectChanges();
    await harness.fixture.whenStable();
    harness.detectChanges();
    await vi.waitFor(() => {
      harness.detectChanges();
      expect(page.querySelector('.info')?.textContent).toContain('43');
    });
    await harness.navigateByUrl('/workspace/activity');
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(harness.routeNativeElement?.querySelector('article')?.textContent).toContain('43');
  });
});
