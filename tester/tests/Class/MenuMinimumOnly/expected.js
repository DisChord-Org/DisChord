import { StringSelectMenu, StringSelectOption } from 'seyfert';
let A = new StringSelectMenu()
    .setCustomId('a')
    .setValuesLength({ min: 2, max: 3 })
    .setOptions([
        new StringSelectOption().setLabel('a').setValue('a'),
        new StringSelectOption().setLabel('b').setValue('b'),
        new StringSelectOption().setLabel('c').setValue('c'),
    ]);
