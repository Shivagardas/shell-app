import { MfeWidgetConfig } from '../models/shell-config';
import { RemoteModuleLoaderService, WebpackContainer } from './remote-module-loader.service';

const widget: MfeWidgetConfig = {
  type: 'mfe',
  id: 'accounts',
  title: 'Accounts',
  remoteEntry: '/example/remoteEntry.js',
  remoteName: 'example',
  exposedModule: './Table',
  moduleName: 'Table',
  componentName: 'Table',
};

class TestLoader extends RemoteModuleLoaderService {
  readonly init = jasmine.createSpy('init').and.resolveTo();
  readonly get = jasmine.createSpy('get').and.callFake(async (name: string) => () => ({ name }));
  imports = 0;

  protected override async importContainer(): Promise<WebpackContainer> {
    this.imports++;
    return { init: this.init, get: this.get };
  }
}

describe('RemoteModuleLoaderService', () => {
  it('shares one initialization across concurrent exports and later requests', async () => {
    const loader = new TestLoader();
    const results = await Promise.all([
      loader.load(widget),
      loader.load({ ...widget, exposedModule: './Chart' }),
    ]);
    expect(results).toEqual([{ name: './Table' }, { name: './Chart' }]);
    await loader.load(widget);
    expect(loader.imports).toBe(1);
    expect(loader.init).toHaveBeenCalledTimes(1);
  });

  it('lets the next request retry a failed initialization', async () => {
    const loader = new TestLoader();
    loader.init.and.rejectWith(new Error('share scope unavailable'));
    await expectAsync(loader.load(widget)).toBeRejectedWithError('share scope unavailable');
    expect(loader.get).not.toHaveBeenCalled();

    loader.init.and.resolveTo();
    await expectAsync(loader.load(widget)).toBeResolvedTo({ name: './Table' });
    expect(loader.init).toHaveBeenCalledTimes(2);
  });

  it('keeps distinct entry points independent', async () => {
    const loader = new TestLoader();
    await loader.load(widget);
    await loader.load({ ...widget, remoteEntry: '/another/remoteEntry.js' });
    expect(loader.init).toHaveBeenCalledTimes(2);
  });
});
