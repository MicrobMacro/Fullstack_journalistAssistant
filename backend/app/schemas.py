from datetime import date
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, HttpUrl, model_validator

Title = Annotated[str, Field(min_length=1, max_length=160)]
Description = Annotated[str, Field(max_length=2000)]
SourceId = Annotated[int, Field(gt=0)]


class Input(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")
    title: Title


class InvestigationInput(Input):
    description: Description = ""
    status: Literal["Сбор данных", "На проверке", "Готово"]


class SourceInput(Input):
    description: Description = ""
    trust: Literal["Высокий", "Средний", "Низкий"]


class ConnectionInput(Input):
    from_id: SourceId
    to_id: SourceId

    @model_validator(mode="after")
    def different_sources(self):
        if self.from_id == self.to_id:
            raise ValueError("Выберите два разных источника")
        return self


class EventInput(Input):
    description: Description = ""
    date: date


class EvidenceInput(Input):
    description: Description = ""
    url: Annotated[HttpUrl, Field(max_length=2083)]


class Response(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int


class CaseResponse(Response):
    investigation_id: int


class InvestigationOut(InvestigationInput, Response):
    pass


class SourceOut(SourceInput, CaseResponse):
    pass


class ConnectionOut(ConnectionInput, CaseResponse):
    pass


class EventOut(EventInput, CaseResponse):
    pass


class EvidenceOut(EvidenceInput, CaseResponse):
    pass
