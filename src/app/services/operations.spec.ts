import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth/auth.service';
import { Operations } from './operations';
it('convierte coordenadas del servidor y guarda por identificador', async () => {
  const unit = {
    id: 'a',
    name: 'Test',
    status: 0,
    type: 'Sanidad',
    color: 'green',
    coordinates: { x: -4, y: 40 },
  };
  const request = vi
    .fn()
    .mockResolvedValueOnce([unit])
    .mockResolvedValueOnce({ ...unit, status: 1 });
  TestBed.configureTestingModule({
    providers: [Operations, { provide: AuthService, useValue: { request } }],
  });
  const ops = TestBed.inject(Operations);
  await ops.load();
  expect(ops.units()[0].x).toBe(-4);
  await ops.update({ ...ops.units()[0], status: 1 });
  expect(request).toHaveBeenLastCalledWith(
    '/troops/a',
    'PUT',
    expect.objectContaining({ coordinates: unit.coordinates, status: 1 }),
  );
  expect(ops.units()[0].status).toBe(1);
});
