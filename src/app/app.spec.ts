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
