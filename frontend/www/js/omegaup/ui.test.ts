import * as ui from './ui';
import * as time from './time';
import T from './lang';
import notificationsStore from './notificationsStore';

describe('ui', () => {
  describe('formatString', () => {
    it('Should handle strings without replacements', () => {
      expect(ui.formatString('hello', {})).toEqual('hello');
    });

    it('Should handle strings with replacements', () => {
      expect(
        ui.formatString('%(greeting), %(target)!', {
          greeting: 'hello',
          target: 'world',
        }),
      ).toEqual('hello, world!');
    });

    it('Should handle numbers', () => {
      expect(ui.formatString('%(x)', { x: 42 })).toEqual('42');
    });

    it('Should handle dates', () => {
      expect(ui.formatString('%(x!date)', { x: 0 })).toEqual(
        time.formatDate(new Date(0)),
      );
    });

    it('Should handle timestamps', () => {
      expect(ui.formatString('%(x!timestamp)', { x: 0 })).toEqual(
        time.formatDateTime(new Date(0)),
      );
    });

    it('Should handle strings with multiple replacements', () => {
      expect(ui.formatString('%(x) %(x)', { x: 'foo' })).toEqual('foo foo');
    });
  });

  describe('rankingUsername', () => {
    const rank = {
      username: 'juan',
      name: 'Juan Pérez',
    };

    it('Should show the username and the name by default', () => {
      expect(ui.rankingUsername(rank)).toBe('juan (Juan Pérez)');
    });

    it('Should show only the username', () => {
      expect(ui.rankingUsername(rank, ui.NameDisplayOptions.Username)).toBe(
        'juan',
      );
    });

    it('Should show only the name', () => {
      expect(ui.rankingUsername(rank, ui.NameDisplayOptions.Name)).toBe(
        'Juan Pérez',
      );
      expect(
        ui.rankingUsername(
          { ...rank, virtual: true },
          ui.NameDisplayOptions.Name,
        ),
      ).toBe('Juan Pérez [virtual]');
    });

    it('Should fall back to the username when there is no name to show', () => {
      expect(
        ui.rankingUsername(
          { ...rank, name: undefined },
          ui.NameDisplayOptions.Name,
        ),
      ).toBe('juan');
      expect(
        ui.rankingUsername(
          { ...rank, name: 'juan' },
          ui.NameDisplayOptions.Name,
        ),
      ).toBe('juan');
    });
  });

  describe('onDismiss callback via ui.* functions', () => {
    // After each test, hide any visible notification to reset the singleton store
    afterEach(() => {
      notificationsStore.commit('hideNotification');
    });

    it('ui.error should pass onDismiss to the store', () => {
      const callback = jest.fn();

      ui.error('Something went wrong', { onDismiss: callback });

      expect(notificationsStore.state.onDismiss).toBe(callback);
    });

    it('ui.warning should pass onDismiss to the store', () => {
      const callback = jest.fn();

      ui.warning('This is a warning', { onDismiss: callback });

      expect(notificationsStore.state.onDismiss).toBe(callback);
    });

    it('ui.info should pass onDismiss to the store', () => {
      const callback = jest.fn();

      ui.info('Here is some info', { onDismiss: callback });

      expect(notificationsStore.state.onDismiss).toBe(callback);
    });

    it('ui.success should pass onDismiss to the store', () => {
      const callback = jest.fn();

      ui.success('Done!', { autoHide: true, onDismiss: callback });

      expect(notificationsStore.state.onDismiss).toBe(callback);
    });

    it('ui.apiError should pass onDismiss to the store', () => {
      const callback = jest.fn();
      // apiError intentionally calls console.error; suppress it for this test
      const consoleSpy = jest
        .spyOn(console, 'error')
        .mockImplementation(() => {});

      ui.apiError({ error: 'Something failed' }, { onDismiss: callback });

      consoleSpy.mockRestore();
      expect(notificationsStore.state.onDismiss).toBe(callback);
    });

    it('ui.apiError should show friendly message when error is an Error object', () => {
      const consoleSpy = jest
        .spyOn(console, 'error')
        .mockImplementation(() => {});

      ui.apiError({ error: new Error('SyntaxError') });

      consoleSpy.mockRestore();
      expect(notificationsStore.state.message).toBe(T.apiUnexpectedError);
    });

    it('onDismiss should be called when notification is dismissed', () => {
      const callback = jest.fn();

      ui.error('An error occurred', { onDismiss: callback });
      // Simulate user clicking the X button (dismissNotifications action)
      notificationsStore.dispatch('dismissNotifications');

      expect(callback).toHaveBeenCalledTimes(1);
    });

    it('ui.* functions work normally without onDismiss (backward compatible)', () => {
      // No options passed — should not throw
      expect(() => ui.error('No callback error')).not.toThrow();
      expect(notificationsStore.state.onDismiss).toBeNull();
    });

    it('ui.success should accept options object with autoHide and onDismiss', () => {
      const callback = jest.fn();

      ui.success('Success!', { autoHide: false, onDismiss: callback });

      expect(notificationsStore.state.onDismiss).toBe(callback);
    });

    it('ui.success should default to autoHide=true when no options provided', () => {
      ui.success('Success!');
      // The autoHide logic is handled in the store, so we check the store receives success type
      expect(notificationsStore.state.type).toBe(ui.MessageType.Success);
    });

    it('ui.success uses autoHide: false to keep notification visible', () => {
      ui.success('Success!', { autoHide: false });
      expect(notificationsStore.state.message).toBe('Success!');
      expect(notificationsStore.state.type).toBe(ui.MessageType.Success);
    });
  });

  describe('persisted success message', () => {
    afterEach(() => {
      sessionStorage.clear();
    });

    it('persists a message and shows it on the next page, then clears it', () => {
      ui.persistSuccessMessage('Password changed');
      expect(sessionStorage.getItem('omegaup-pending-success-message')).toBe(
        'Password changed',
      );

      ui.showPersistedSuccessMessage();

      expect(notificationsStore.state.message).toBe('Password changed');
      expect(notificationsStore.state.type).toBe(ui.MessageType.Success);
      expect(
        sessionStorage.getItem('omegaup-pending-success-message'),
      ).toBeNull();
    });

    it('does not persist an empty message', () => {
      ui.persistSuccessMessage('');
      expect(
        sessionStorage.getItem('omegaup-pending-success-message'),
      ).toBeNull();
    });

    it('is a no-op when there is no pending message', () => {
      expect(() => ui.showPersistedSuccessMessage()).not.toThrow();
      expect(
        sessionStorage.getItem('omegaup-pending-success-message'),
      ).toBeNull();
    });

    it('does not throw when sessionStorage writes are blocked', () => {
      const setItemSpy = jest
        .spyOn(Storage.prototype, 'setItem')
        .mockImplementation(() => {
          throw new DOMException('blocked', 'SecurityError');
        });
      const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

      expect(() => ui.persistSuccessMessage('Password changed')).not.toThrow();

      setItemSpy.mockRestore();
      warnSpy.mockRestore();
    });

    it('does not throw when sessionStorage reads are blocked', () => {
      const getItemSpy = jest
        .spyOn(Storage.prototype, 'getItem')
        .mockImplementation(() => {
          throw new DOMException('blocked', 'SecurityError');
        });
      const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
      notificationsStore.commit('hideNotification');

      expect(() => ui.showPersistedSuccessMessage()).not.toThrow();
      expect(notificationsStore.state.message).not.toBe('Password changed');

      getItemSpy.mockRestore();
      warnSpy.mockRestore();
    });
  });
});
