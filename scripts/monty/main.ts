import { mount } from 'svelte';
import Audiobook from '../../src/routes/monty-book/+page.svelte';

const target = document.getElementById('audiobook');
if (!target) throw new Error('Audiobook container is missing.');
mount(Audiobook, { target });
