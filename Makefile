.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara1249 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara1249 demo

grafico:
	./bin/ara1249 grafico > assets/grafico.svg

serve:
	./bin/ara1249 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara1249 grafico > /tmp/ara1249-grafico-check.svg
	diff assets/grafico.svg /tmp/ara1249-grafico-check.svg
	./bin/ara1249 demo > /dev/null
	./bin/ara1249 simulate exemplo/fornecedores.json > /dev/null

clean:
	rm -rf node_modules dist __pycache__ tools/__pycache__
