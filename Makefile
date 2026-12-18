.PHONY: bootstrap brand up down seed test-all load-test build-android build-ios build-web contracts

bootstrap:
	bash scripts/bootstrap.sh
	node scripts/generate-contracts.mjs
	node scripts/generate-brand.mjs

brand:
	node scripts/generate-brand.mjs

up:
	docker compose up -d --build

down:
	docker compose down

seed:
	docker compose exec api npx prisma migrate deploy
	docker compose exec api npx prisma db seed

contracts:
	node scripts/generate-contracts.mjs

test-all:
	node scripts/test-all.mjs

load-test:
	k6 run load-tests/peak-profile.js

build-android:
	cd apps/mobile && flutter build apk --release && flutter build appbundle --release

build-ios:
	@echo "iOS builds require macOS + Xcode: cd apps/mobile && flutter build ipa --release"

build-web:
	cd apps/mobile && flutter build web --release
