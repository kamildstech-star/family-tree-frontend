<?php

use App\Family\Graph;
use App\Family\People;
use App\Models\User;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Support\Facades\Hash;

$backend = $argv[1];
require "$backend/vendor/autoload.php";
$app = require "$backend/bootstrap/app.php";
$app->make(Kernel::class)->bootstrap();

$db = config('database.connections.sqlite.database');
if (! $app->environment('testing') || config('database.default') !== 'sqlite'
    || $db !== getenv('DB_DATABASE') || ! $db || basename(dirname($db)) !== basename(getenv('FT_E2E_TMP'))
    || ! str_starts_with(basename(dirname($db)), 'family-tree-e2e-')) {
    throw new LogicException('The browser fixture requires a disposable SQLite database.');
}

$actor = new User;
$actor->forceFill([
    'name' => 'Browser Review Admin',
    'email' => getenv('FT_E2E_EMAIL'),
    'password' => Hash::make(getenv('FT_E2E_PASSWORD')),
    'role' => 'admin',
    'is_active' => true,
])->save();

$person = static fn (string $name) => People::create(['full_name' => $name], $actor->id);
$elder = $person('Review Elder');
$root = $person('Review Root');
$child = $person('Review Child A');
$kids = [$child];
for ($i = 2; $i <= 41; $i++) {
    $kids[] = $person(sprintf('Review Child %02d', $i));
}
Graph::mutate($actor->id, function () use ($actor, $elder, $root, $kids): void {
    Graph::parentLocked($elder, $root, 'mother', $actor->id);
    foreach ($kids as $kid) {
        Graph::parentLocked($root, $kid, 'mother', $actor->id, note: 'Original specimen note');
    }
});

echo json_encode(compact('elder', 'root', 'child'), JSON_THROW_ON_ERROR);
