from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from .models import Connection, Investigation, Source


def scope(query, model, case_id, owner_id):
    if model is Investigation:
        return query.where(model.owner_id == owner_id)
    return query.where(model.investigation_id == case_id)


def list_records(db, model, case_id, owner_id):
    return db.scalars(scope(select(model), model, case_id, owner_id).order_by(model.id)).all()


def find(db, model, record_id, case_id, owner_id):
    item = db.scalar(scope(select(model).where(model.id == record_id), model, case_id, owner_id))
    if item is None:
        raise HTTPException(404, "Запись не найдена")
    return item


def commit(db):
    try:
        db.commit()
    except IntegrityError as error:
        db.rollback()
        raise HTTPException(409, "Не удалось сохранить: проверьте связанные записи") from error


def save(db, model, case_id, owner_id, payload, item=None):
    values = payload.model_dump()
    if model is Connection:
        for key in ("from_id", "to_id"):
            find(db, Source, values[key], case_id, owner_id)
    if "url" in values:
        values["url"] = str(values["url"])

    if item is None:
        item = model(**values)
        if model is Investigation:
            item.owner_id = owner_id
        else:
            item.investigation_id = case_id
        db.add(item)
    else:
        for key, value in values.items():
            setattr(item, key, value)

    commit(db)
    db.refresh(item)
    return item


def remove(db, item):
    db.delete(item)
    commit(db)
