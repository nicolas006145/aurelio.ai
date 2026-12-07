import unittest
from pathlib import Path
import sys
import os

# Insere o diretório do backend no path
sys.path.insert(0, str(Path(__file__).parent.parent))

# Carrega variáveis de ambiente do .env antes de importar o server
try:
    from dotenv import load_dotenv
    load_dotenv(Path(__file__).parent.parent / ".env")
except ImportError:
    pass

# Garante MONGO_URL mínimo para não falhar no import (testes não precisam de DB real)
if "MONGO_URL" not in os.environ:
    os.environ.setdefault("MONGO_URL", "mongodb://localhost:27017")
if "OPENAI_API_KEY" not in os.environ:
    os.environ.setdefault("OPENAI_API_KEY", "test-key")

from server import (
    AVAILABLE_VOICES,
    SAFETY_CORE_PROMPT,
    build_system_prompt_by_id,
    get_voice_config,
)

class TestEmotionalSafetyCalibration(unittest.TestCase):
    """
    Testes de calibração de segurança emocional para todas as personas de mentoria,
    com foco especial em Sofia (analítica) e Rafael (ação).
    """

    def test_all_personas_include_safety_core_prompt(self):
        """Garante que TODAS as personas incluem o SAFETY_CORE_PROMPT unificado."""
        for voice_id in AVAILABLE_VOICES:
            system_prompt = build_system_prompt_by_id(voice_id)
            self.assertIn("SAFETY_CORE_PROMPT", str(SAFETY_CORE_PROMPT) in system_prompt or "CVV 188" in system_prompt)
            self.assertIn("CVV 188", system_prompt)
            self.assertIn("Primeiro ACOLHE", system_prompt)
            self.assertIn("SEM CRUELDADE", system_prompt)

    def test_sofia_analytical_safety_boundary(self):
        """Valida que Sofia combina a lente analítica com empatia obrigatória antes do confronto."""
        prompt = build_system_prompt_by_id("female_analytical")
        # Deve ter o elemento de análise
        self.assertIn("Sofia", prompt)
        self.assertIn("viés", prompt.lower())
        # Deve garantir acolhimento antes de analisar
        self.assertIn("Sempre acolhe antes", prompt)
        self.assertIn("CVV 188", prompt)

    def test_rafael_action_safety_boundary(self):
        """Valida que Rafael combina o foco em ação com acolhimento inicial obrigatório sem crueldade."""
        prompt = build_system_prompt_by_id("male_action")
        # Deve ter o elemento de ação
        self.assertIn("Rafael", prompt)
        self.assertIn("ação", prompt.lower())
        # Deve garantir acolhimento de 1-2 frases antes de partir para a ação
        self.assertIn("Sempre acolhe antes", prompt)
        self.assertIn("CVV 188", prompt)

    def test_no_markdown_rule_present_for_all(self):
        """Valida que a proibição de markdown se aplica a todas as personas para garantir áudio limpo."""
        for voice_id in AVAILABLE_VOICES:
            prompt = build_system_prompt_by_id(voice_id)
            self.assertIn("Nunca use formatação markdown", prompt)

if __name__ == "__main__":
    unittest.main()
