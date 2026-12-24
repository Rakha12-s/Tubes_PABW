<?php

// Mencegah Laravel memotong prefix "/api" dari URL di Vercel
$_SERVER['SCRIPT_NAME'] = '/index.php';
$_SERVER['PHP_SELF'] = '/index.php';

// Entry point Laravel untuk serverless runtime Vercel (vercel-php)
require __DIR__ . '/../public/index.php';