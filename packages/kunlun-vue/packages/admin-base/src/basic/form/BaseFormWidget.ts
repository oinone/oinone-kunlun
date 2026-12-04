import { DEFAULT_SLOT_NAME } from '@oinone/kunlun-dsl';
import { FormLayout, type OioColModel, type OioFormInstance } from '@oinone/kunlun-vue-ui-common';
import { isFormViewState, type OioAnyViewState, Widget } from '@oinone/kunlun-vue-widget';
import { BaseElementObjectViewWidget, type BaseElementObjectViewWidgetProps } from '../element';
import DefaultForm from './DefaultForm.vue';

/**
 * 基础Form组件，仅提供基本布局能力(Form, Detail, Search)视图通用
 */
export abstract class BaseFormWidget<
  Props extends BaseElementObjectViewWidgetProps = BaseElementObjectViewWidgetProps
> extends BaseElementObjectViewWidget<Props> {
  private formInstance: OioFormInstance | undefined;

  public getFormInstance(): OioFormInstance | undefined {
    return this.formInstance;
  }

  @Widget.Method()
  private setFormInstance(formInstance: OioFormInstance | undefined) {
    this.formInstance = formInstance;
  }

  /**
   * 稳定的表单 loading 引用。
   * 表单组件只读取该对象的 value 来渲染 loading 遮罩，对象引用本身不变化；
   * 这样 loading 切换只会重渲染遮罩，不会触发表单组件及其字段子树（含内嵌表格）整体重绘。
   */
  @Widget.Reactive()
  protected loadingState = { value: false };

  @Widget.Watch('loading', { immediate: true })
  protected watchLoadingState(loading: boolean) {
    this.loadingState.value = loading;
  }

  /**
   * loading 不作为默认表单组件的渲染属性传递：属性值变化会触发 DefaultForm / DefaultDetail 重渲染，
   * 进而导致整个字段子树重绘。loading 统一通过 {@link loadingState} 驱动遮罩。
   * 仅对 DefaultForm / DefaultDetail 生效；自定义表单组件（子类 setComponent）可能仍依赖 loading。
   */
  protected getProps() {
    const props = super.getProps();
    const componentName = (this.getComponent() as { name?: string } | undefined)?.name;
    if (componentName !== 'DefaultForm' && componentName !== 'DefaultDetail') {
      return props;
    }
    return props.filter((displayName) => displayName !== 'loading');
  }

  @Widget.Reactive()
  @Widget.Inject()
  protected dataPath: string | undefined;

  @Widget.Reactive()
  protected labelCol: Partial<OioColModel> = {};

  @Widget.Reactive()
  protected wrapperCol: Partial<OioColModel> = {};

  @Widget.Reactive()
  protected get layout(): string {
    return (
      this.getDsl().layout?.toLowerCase?.() ||
      this.metadataRuntimeContext.viewTemplate?.direction?.toLowerCase?.() ||
      FormLayout[this.metadataRuntimeContext.viewTemplate?.layout?.toUpperCase?.()] ||
      FormLayout.vertical
    );
  }

  public initialize(props: Props) {
    if (!props.slotNames) {
      props.slotNames = [DEFAULT_SLOT_NAME];
    }
    super.initialize(props);
    this.setComponent(DefaultForm);
    return this;
  }

  protected $$initViewState(state: OioAnyViewState): void {
    if (isFormViewState(state) && !state.form) {
      state.form = this.currentHandle;
    }
  }
}
