## Why

На доске нельзя убрать ошибочно созданную или больше не нужную карточку. Каждая карточка остаётся на сервере навсегда.

## What Changes

- У каждой карточки появляется элемент управления удалением.
- После удаления карточка исчезает из интерфейса и удаляется с сервера.
- После перезагрузки удалённая карточка не появляется снова.

## Capabilities

### New Capabilities
- `card-management`: управление жизненным циклом карточки на доске

### Modified Capabilities

## Impact

`client/src/api/cards.ts`, `client/src/components/BoardCard`, `client/src/components/BoardColumn`.