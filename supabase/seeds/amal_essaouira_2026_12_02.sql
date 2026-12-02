-- The basketball club bb-ase is "Amal Essaouira" (was "AS Essaouira"). Re-runnable; only this row changes.
update public.teams set name = 'Amal Essaouira' where slug = 'basketball-bb-ase' and name <> 'Amal Essaouira';
