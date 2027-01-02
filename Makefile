BUCKET          ?= mi-online-tools-prd
DISTRIBUTION_ID ?= E1XJSEMRS07YR8
FRONTEND_DIR    := frontend
DIST_DIR        := $(FRONTEND_DIR)/dist

.PHONY: deploy check build clean-bucket upload invalidate

deploy: check build clean-bucket upload invalidate

# Bloqueia o deploy sem versão nova (ver tools/release/check-deploy.sh).
check:
	./tools/release/check-deploy.sh $(BUCKET)

build:
	cd $(FRONTEND_DIR) && npm ci && npm run build

clean-bucket: check
	aws s3 rm s3://$(BUCKET)/ --recursive

# Arquivos com hash no nome (assets/) são imutáveis; index.html e os arquivos do PWA que mantêm
# o mesmo nome entre deploys (service worker, manifest) nunca ficam em cache —
# senão o navegador não percebe a versão nova.
NO_CACHE := index.html sw.js manifest.webmanifest

upload: check
	aws s3 sync $(DIST_DIR)/ s3://$(BUCKET)/ \
		$(foreach f,$(NO_CACHE),--exclude "$(f)") \
		--cache-control "public,max-age=31536000,immutable"
	$(foreach f,$(NO_CACHE),aws s3 cp $(DIST_DIR)/$(f) s3://$(BUCKET)/$(f) --cache-control "no-cache" &&) true
	node -p "require('./$(FRONTEND_DIR)/package.json').version" | \
		aws s3 cp - s3://$(BUCKET)/version.txt --cache-control "no-cache" --content-type "text/plain"

invalidate:
	aws cloudfront create-invalidation \
		--distribution-id $(DISTRIBUTION_ID) \
		--paths "/*"
