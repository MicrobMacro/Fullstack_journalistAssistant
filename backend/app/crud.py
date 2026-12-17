from typing import TypeVar

from fastapi import HTTPException
from pydantic import BaseModel
from sqlalchemy import Select, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from .models import CaseRecord, Connection, Investigation, Source

Record = TypeVar("Record", bound=Investigation | CaseRecord)


def scoped_records(model: type[Record], case_id: int | None, owner_id: int) -> Select[tuple[Record]]:
    if model is Investigation:
        return select(model).where(model.owner_id == owner_id)
    return select(model).where(model.investigation_id == case_id)


def list_records(db: Session, model: type[Record], case_id: int | None, owner_id: int):
    statement = scoped_records(model, case_id, owner_id).order_by(model.id)
    return db.scalars(statement).all()


def get_record(db: Session, model: type[Record], record_id: int, case_id: int | None, owner_id: int) -> Record:
    statement = scoped_records(model, case_id, owner_id).where(model.id == record_id)
    item = db.scalar(statement)
    if item is None:
        raise HTTPException(404, "Запись не найдена")
    return item


def commit_changes(db: Session) -> None:
    try:
        db.commit()
    except IntegrityError as error:
        db.rollback()
        raise HTTPException(409, "Не удалось сохранить: проверьте связанные записи") from error


def validated_values(db: Session, model: type[Record], case_id: int | None, owner_id: int, payload: BaseModel):
    values = payload.model_dump()
    if model is Connection:
        for key in ("from_id", "to_id"):
            get_record(db, Source, values[key], case_id, owner_id)
    if "url" in values:
        values["url"] = str(values["url"])

    return values


def create_record(db: Session, model: type[Record], case_id: int | None, owner_id: int, payload: BaseModel) -> Record:
    values = validated_values(db, model, case_id, owner_id, payload)
    if model is Investigation:
        values["owner_id"] = owner_id
    else:
        values["investigation_id"] = case_id

    item = model(**values)
    db.add(item)
    commit_changes(db)
    db.refresh(item)
    return item


def update_record(db: Session, item: Record, case_id: int | None, owner_id: int, payload: BaseModel) -> Record:
    values = validated_values(db, type(item), case_id, owner_id, payload)
    for key, value in values.items():
        setattr(item, key, value)
    commit_changes(db)
    db.refresh(item)
    return item


def delete_record(db: Session, item: Investigation | CaseRecord) -> None:
    db.delete(item)
    commit_changes(db)
