<?php

use App\Http\Controllers\ApplicationController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\StageController;
use App\Http\Controllers\UserController;
use App\Http\Middleware\SsoAuthenticate;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| SSO Authentication: Pass ?session_id=<value> on first visit to authenticate.
| The middleware will validate against the remote SSO DB and create a local session.
|
*/

// Health check (no auth)
Route::get('/ping', fn() => response()->json(['status' => 'ok']));

// Unauthorized page
Route::get('/unauthorized', fn() => inertia('Errors/Unauthorized'))->name('unauthorized');

// All protected routes
Route::middleware([SsoAuthenticate::class, \App\Http\Middleware\BindAuthUser::class])
    ->group(function () {

        // Dashboard
        Route::get('/', [DashboardController::class, 'index'])->name('dashboard');

        // ---- Applications ----
        Route::prefix('applications')->name('applications.')->group(function () {
            Route::get('/',           [ApplicationController::class, 'allApplications'])->name('index');
            Route::post('/',          [ApplicationController::class, 'store'])->name('store');
            Route::get('/inbox',      [ApplicationController::class, 'inbox'])->name('inbox');
            Route::get('/completed',  [ApplicationController::class, 'completed'])->name('completed');
            Route::get('/rejected',   [ApplicationController::class, 'rejected'])->name('rejected');
            Route::get('/endorsed-smd', [ApplicationController::class, 'endorsedSmd'])->name('endorsed-smd');
            Route::get('/adr',        [ApplicationController::class, 'adr'])->name('adr');

            Route::get('/{id}',              [ApplicationController::class, 'show'])->name('show');
            Route::put('/{id}',              [ApplicationController::class, 'update'])->name('update');
            Route::post('/{id}/advance',     [ApplicationController::class, 'advance'])->name('advance');
            Route::post('/{id}/return',      [ApplicationController::class, 'returnStage'])->name('return');
            Route::post('/{id}/reject',      [ApplicationController::class, 'reject'])->name('reject');
            Route::post('/{id}/protest',     [ApplicationController::class, 'protest'])->name('protest');
            Route::post('/{id}/endorse-smd', [ApplicationController::class, 'endorseSmd'])->name('endorse-smd');
            Route::post('/{id}/assign-examiner', [ApplicationController::class, 'assignExaminer'])->name('assign-examiner');
        });

        // ---- Stages ----
        Route::prefix('stages')->name('stages.')->group(function () {
            Route::get('/',                    [StageController::class, 'index'])->name('index');
            Route::get('/{id}',                [StageController::class, 'show'])->name('show');
            Route::post('/{id}/assign-user',   [StageController::class, 'assignUser'])->name('assign-user');
            Route::delete('/{id}/users/{userId}', [StageController::class, 'removeUser'])->name('remove-user');
        });

        // ---- Users ----
        Route::prefix('users')->name('users.')->group(function () {
            Route::get('/',                    [UserController::class, 'index'])->name('index');
            Route::patch('/{id}/toggle-active',[UserController::class, 'toggleActive'])->name('toggle-active');
            Route::patch('/{id}/type',         [UserController::class, 'updateType'])->name('update-type');
        });
    });
