import { Service, WritableSignal } from '@angular/core';
import { FieldTree, FormOptions, email, form, maxLength, minLength, pattern, readonly, required } from '@angular/forms/signals';

import { keepEmptyBoolean, keepEmptyText } from 'app/shared/form';
import { IUserManagement, NewUserManagement } from '../user-management.model';

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { login: unknown }> = Partial<Omit<T, 'login'>> & { login: T['login'] };

/**
 * Type for the createFormModel argument.
 * It accepts IUserManagement for edit and NewUserManagementFormInput for create.
 */
type UserManagementFormInput = IUserManagement | PartialWithRequiredKeyOf<NewUserManagement>;

type UserManagementFormDefaults = Pick<NewUserManagement, 'login' | 'activated' | 'langKey' | 'authorities'>;

/**
 * The value of the form: the text fields are strings, empty when the entity has no value, and the dates and times
 * are the text of their inputs.
 */
export type UserManagementFormModel = {
  id: string;
  login: string;
  firstName: string;
  lastName: string;
  email: string;
  activated: boolean;
  langKey: string;
  authorities: NonNullable<IUserManagement['authorities']>;
};

export type UserManagementForm = FieldTree<UserManagementFormModel>;

@Service()
export class UserManagementFormService {
  createUserManagementFormModel(userManagement?: UserManagementFormInput): UserManagementFormModel {
    const value: Partial<IUserManagement> | Partial<NewUserManagement> = { ...this.getFormDefaults(), ...userManagement };
    return {
      id: value.id ?? '',
      login: value.login ?? '',
      firstName: value.firstName ?? '',
      lastName: value.lastName ?? '',
      email: value.email ?? '',
      activated: value.activated ?? false,
      langKey: value.langKey ?? '',
      authorities: value.authorities ?? [],
    };
  }

  /**
   * The form of the model, its validation included, created in an injection context.
   */
  createUserManagementForm(
    model: WritableSignal<UserManagementFormModel>,
    options: FormOptions<UserManagementFormModel> = {},
  ): UserManagementForm {
    return form(
      model,
      path => {
        readonly(path.id);
        required(path.login);
        maxLength(path.login, 50);
        pattern(path.login, new RegExp('^[a-zA-Z0-9!$&*+=?^_`{|}~.-]+@[a-zA-Z0-9-]+(?:\\.[a-zA-Z0-9-]+)*$|^[_.@A-Za-z0-9-]+$')); // NOSONAR
        maxLength(path.firstName, 50);
        maxLength(path.lastName, 50);
        required(path.email);
        email(path.email);
        minLength(path.email, 5);
        maxLength(path.email, 191);
        minLength(path.langKey, 2);
        maxLength(path.langKey, 10);
      },
      options,
    );
  }

  /**
   * The entity of the form. An empty value of the form keeps the empty value of the edited entity, a null one included.
   */
  getUserManagement(model: UserManagementFormModel, userManagement?: UserManagementFormInput | null): IUserManagement | NewUserManagement {
    return {
      id: keepEmptyText(model.id, userManagement?.id),
      login: model.login || null,
      firstName: keepEmptyText(model.firstName, userManagement?.firstName),
      lastName: keepEmptyText(model.lastName, userManagement?.lastName),
      email: model.email || null,
      activated: keepEmptyBoolean(model.activated, userManagement?.activated),
      langKey: model.langKey || null,
      authorities: model.authorities,
    };
  }

  private getFormDefaults(): UserManagementFormDefaults {
    return {
      login: null,
      activated: true,
      langKey: 'en',
      authorities: [],
    };
  }
}
