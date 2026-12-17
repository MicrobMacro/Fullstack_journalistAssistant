from typing import Annotated

from fastapi import APIRouter, Depends, Path

from . import crud, models, schemas
from .auth import CurrentUser
from .database import Db

router = APIRouter(prefix="/api")
RecordId = Annotated[int, Path(gt=0)]


def investigation(db: Db, investigation_id: RecordId, user: CurrentUser):
    return crud.get_record(db, models.Investigation, investigation_id, None, user.id).id


def no_parent():
    return None


def add_crud(path, model, input_schema, output_schema, parent=no_parent):
    case_dependency = Depends(parent)

    @router.get(path, response_model=list[output_schema])
    def list_items(db: Db, user: CurrentUser, case_id: int | None = case_dependency):
        return crud.list_records(db, model, case_id, user.id)

    @router.post(path, response_model=output_schema, status_code=201)
    def create_item(payload: input_schema, db: Db, user: CurrentUser, case_id: int | None = case_dependency):
        return crud.create_record(db, model, case_id, user.id, payload)

    item_path = path + "/{record_id}"

    @router.get(item_path, response_model=output_schema)
    def get_item(record_id: RecordId, db: Db, user: CurrentUser, case_id: int | None = case_dependency):
        return crud.get_record(db, model, record_id, case_id, user.id)

    @router.put(item_path, response_model=output_schema)
    def update_item(record_id: RecordId, payload: input_schema, db: Db, user: CurrentUser, case_id: int | None = case_dependency):
        item = crud.get_record(db, model, record_id, case_id, user.id)
        return crud.update_record(db, item, case_id, user.id, payload)

    @router.delete(item_path, status_code=204)
    def delete_item(record_id: RecordId, db: Db, user: CurrentUser, case_id: int | None = case_dependency):
        item = crud.get_record(db, model, record_id, case_id, user.id)
        crud.delete_record(db, item)


add_crud("/investigations", models.Investigation, schemas.InvestigationInput, schemas.InvestigationOut)

case_path = "/investigations/{investigation_id}"
add_crud(case_path + "/sources", models.Source, schemas.SourceInput, schemas.SourceOut, investigation)
add_crud(case_path + "/connections", models.Connection, schemas.ConnectionInput, schemas.ConnectionOut, investigation)
add_crud(case_path + "/events", models.Event, schemas.EventInput, schemas.EventOut, investigation)
add_crud(case_path + "/evidence", models.Evidence, schemas.EvidenceInput, schemas.EvidenceOut, investigation)
