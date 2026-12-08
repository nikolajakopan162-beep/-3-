## Why

У карточки есть признак выполненности, но сервер не предоставляет способ изменить это поле.

## What Changes

- На карточке появляется элемент переключения состояния выполненности.
- Сервер принимает отдельное PATCH-изменение конкретной карточки.
- Негодное значение отклоняется с кодом 400.

## Capabilities

### New Capabilities
- `card-management`: изменение состояния карточки

### Modified Capabilities

## Impact

`server/routes`, `server/controllers`, `server/services`, `server/middleware`, `client/src/api/cards.ts`, карточка и колонка доски.